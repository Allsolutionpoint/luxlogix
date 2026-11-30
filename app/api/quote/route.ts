import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/src/db/index.ts';
import { ensureReferenceData } from '@/src/db/ensure-seed.ts';
import { pricingRules, serviceAreas } from '@/src/db/schema.ts';
import { calculateShipmentQuote, estimateCityCorridor } from '@/src/lib/pricing.ts';
import { checkRateLimit } from '@/src/lib/rate-limit.ts';

const quoteRequestSchema = z.object({
  pickupCity: z.string().min(2).max(100),
  pickupPincode: z.string().regex(/^\d{6}$/).optional(),
  deliveryCity: z.string().min(2).max(100),
  deliveryPincode: z.string().regex(/^\d{6}$/).optional(),
  vehicleCategory: z.string().min(2).max(60),
  weightKg: z.coerce.number().min(0.5).max(30000),
  lengthCm: z.coerce.number().min(1).max(1500).default(30),
  widthCm: z.coerce.number().min(1).max(400).default(30),
  heightCm: z.coerce.number().min(1).max(400).default(30),
  deliverySpeed: z.enum(['standard', 'express', 'same_day']).default('standard'),
  insuranceSelected: z.boolean().default(false),
  codSelected: z.boolean().default(false),
});

async function computeGoogleDistance(originText: string, destinationText: string) {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!apiKey) return null;

  try {
    // Server-side Google Maps Geocoding + Routes API (modern v2)
    const [geoOrigRes, geoDestRes] = await Promise.all([
      fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(originText + ', India')}&region=in&key=${apiKey}`
      ),
      fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(destinationText + ', India')}&region=in&key=${apiKey}`
      ),
    ]);

    const geoOrig = await geoOrigRes.json();
    const geoDest = await geoDestRes.json();

    const origLoc = geoOrig?.results?.[0]?.geometry?.location;
    const destLoc = geoDest?.results?.[0]?.geometry?.location;

    if (!origLoc || !destLoc) return null;

    const routesRes = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'routes.distanceMeters,routes.duration',
      },
      body: JSON.stringify({
        origin: { location: { latLng: { latitude: origLoc.lat, longitude: origLoc.lng } } },
        destination: { location: { latLng: { latitude: destLoc.lat, longitude: destLoc.lng } } },
        travelMode: 'DRIVE',
        routingPreference: 'TRAFFIC_AWARE',
      }),
    });

    if (routesRes.ok) {
      const routesData = await routesRes.json();
      const distanceMeters = routesData?.routes?.[0]?.distanceMeters;
      if (typeof distanceMeters === 'number' && distanceMeters > 0) {
        return {
          distanceKm: Math.max(5, Math.round(distanceMeters / 1000)),
          pickupCoords: { lat: origLoc.lat as number, lng: origLoc.lng as number },
          deliveryCoords: { lat: destLoc.lat as number, lng: destLoc.lng as number },
          source: 'google_routes_api' as const,
        };
      }
    }
  } catch (err) {
    console.error('Google Routes/Geocoding lookup fallback triggered:', err);
  }
  return null;
}

export async function GET() {
  try {
    await ensureReferenceData();
    const rules = await db.select().from(pricingRules);
    return NextResponse.json({ rules });
  } catch (err) {
    console.error('Pricing rules GET error:', err);
    return NextResponse.json({ error: 'Failed to load pricing tariffs.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'unknown';
  if (!checkRateLimit(`quote:${ip}`, 50, 60_000)) {
    return NextResponse.json({ error: 'Rate limit reached for quote calculations.' }, { status: 429 });
  }

  try {
    await ensureReferenceData();
    const body = await req.json();
    const parsed = quoteRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please complete all dimensions, weight, pickup, and delivery details.' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const ruleRows = await db
      .select()
      .from(pricingRules)
      .where(eq(pricingRules.vehicleCategory, input.vehicleCategory))
      .limit(1);

    if (!ruleRows.length) {
      return NextResponse.json({ error: 'Selected vehicle category tariff not found.' }, { status: 404 });
    }

    // Check PIN code serviceability if PINs supplied
    let pickupArea = null;
    let deliveryArea = null;
    if (input.pickupPincode) {
      const pRows = await db
        .select()
        .from(serviceAreas)
        .where(eq(serviceAreas.pincode, input.pickupPincode))
        .limit(1);
      pickupArea = pRows[0] || null;
    }
    if (input.deliveryPincode) {
      const dRows = await db
        .select()
        .from(serviceAreas)
        .where(eq(serviceAreas.pincode, input.deliveryPincode))
        .limit(1);
      deliveryArea = dRows[0] || null;
    }

    const googleRoute = await computeGoogleDistance(
      input.pickupPincode ? `${input.pickupCity} ${input.pickupPincode}` : input.pickupCity,
      input.deliveryPincode ? `${input.deliveryCity} ${input.deliveryPincode}` : input.deliveryCity
    );

    const corridor = googleRoute || {
      ...estimateCityCorridor(input.pickupCity, input.deliveryCity),
      source: 'corridor_estimate' as const,
    };

    const quote = calculateShipmentQuote({
      weightKg: input.weightKg,
      lengthCm: input.lengthCm,
      widthCm: input.widthCm,
      heightCm: input.heightCm,
      distanceKm: corridor.distanceKm,
      deliverySpeed: input.deliverySpeed,
      insuranceSelected: input.insuranceSelected,
      codSelected: input.codSelected,
      rule: ruleRows[0],
    });

    const baseDays = Math.max(1, Math.ceil(corridor.distanceKm / 480));
    const estimatedDays =
      input.deliverySpeed === 'same_day' ? 0 : input.deliverySpeed === 'express' ? Math.max(1, Math.ceil(baseDays * 0.6)) : baseDays + 1;

    return NextResponse.json({
      quote,
      distanceSource: corridor.source,
      pickupCoords: corridor.pickupCoords,
      deliveryCoords: corridor.deliveryCoords,
      estimatedTransitDays: estimatedDays,
      serviceability: {
        pickupChecked: Boolean(input.pickupPincode),
        pickupServiceable: pickupArea ? pickupArea.pickupAvailable : null,
        pickupArea,
        deliveryChecked: Boolean(input.deliveryPincode),
        deliveryServiceable: deliveryArea ? deliveryArea.deliveryAvailable : null,
        deliveryArea,
      },
    });
  } catch (err) {
    console.error('Quote POST error:', err);
    return NextResponse.json({ error: 'Unable to calculate shipment quote.' }, { status: 500 });
  }
}
