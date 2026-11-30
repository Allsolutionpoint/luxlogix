import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/src/db/index.ts';
import { ensureReferenceData } from '@/src/db/ensure-seed.ts';
import { pricingRules, serviceAreas, shipmentEvents, shipments } from '@/src/db/schema.ts';
import { authenticateRequest, logAudit } from '@/src/lib/auth-server.ts';
import { dispatchNotification } from '@/src/lib/notify.ts';
import { calculateShipmentQuote, estimateCityCorridor } from '@/src/lib/pricing.ts';
import { checkRateLimit } from '@/src/lib/rate-limit.ts';

const createShipmentSchema = z.object({
  serviceSlug: z.string().min(2).max(80),
  shipmentType: z.string().min(2).max(80),
  vehicleCategory: z.string().min(2).max(60),
  deliverySpeed: z.enum(['standard', 'express', 'same_day']).default('standard'),
  pickupCity: z.string().min(2).max(100),
  pickupState: z.string().min(2).max(80),
  pickupPincode: z.string().regex(/^\d{6}$/, 'Valid 6-digit pickup PIN required'),
  pickupAddress: z.string().min(5).max(300),
  deliveryCity: z.string().min(2).max(100),
  deliveryState: z.string().min(2).max(80),
  deliveryPincode: z.string().regex(/^\d{6}$/, 'Valid 6-digit delivery PIN required'),
  deliveryAddress: z.string().min(5).max(300),
  senderName: z.string().min(2).max(100),
  senderPhone: z.string().min(8).max(20),
  customerEmail: z.string().email(),
  receiverName: z.string().min(2).max(100),
  receiverPhone: z.string().min(8).max(20),
  weightKg: z.coerce.number().min(0.5).max(30000),
  lengthCm: z.coerce.number().min(1).max(1500),
  widthCm: z.coerce.number().min(1).max(400),
  heightCm: z.coerce.number().min(1).max(400),
  pickupDate: z.string().min(6).max(30),
  insuranceSelected: z.boolean().default(false),
  codSelected: z.boolean().default(false),
  documentName: z.string().max(180).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const authed = await authenticateRequest(req);
    if (!authed) {
      return NextResponse.json({ error: 'Authentication required to view shipments.' }, { status: 401 });
    }

    if (authed.role === 'admin') {
      const all = await db.select().from(shipments).orderBy(desc(shipments.createdAt)).limit(200);
      return NextResponse.json({ shipments: all });
    }

    const mine = await db
      .select()
      .from(shipments)
      .where(eq(shipments.customerUid, authed.uid))
      .orderBy(desc(shipments.createdAt));

    return NextResponse.json({ shipments: mine });
  } catch (err) {
    console.error('Shipments GET error:', err);
    return NextResponse.json({ error: 'Failed to load shipments.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'unknown';
  if (!checkRateLimit(`book:${ip}`, 20, 60_000)) {
    return NextResponse.json({ error: 'Too many booking requests. Please wait a minute.' }, { status: 429 });
  }

  try {
    await ensureReferenceData();
    const authed = await authenticateRequest(req);
    const body = await req.json();
    const parsed = createShipmentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid booking fields.' },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Verify PIN serviceability in DB
    const [pickupPinRow, deliveryPinRow] = await Promise.all([
      db.select().from(serviceAreas).where(eq(serviceAreas.pincode, data.pickupPincode)).limit(1),
      db.select().from(serviceAreas).where(eq(serviceAreas.pincode, data.deliveryPincode)).limit(1),
    ]);

    if (!pickupPinRow.length || !pickupPinRow[0].pickupAvailable) {
      return NextResponse.json(
        { error: `Pickup PIN ${data.pickupPincode} is not currently serviceable for automated pickup.` },
        { status: 400 }
      );
    }
    if (!deliveryPinRow.length || !deliveryPinRow[0].deliveryAvailable) {
      return NextResponse.json(
        { error: `Delivery PIN ${data.deliveryPincode} is not currently serviceable.` },
        { status: 400 }
      );
    }
    if (data.codSelected && !deliveryPinRow[0].codEligible) {
      return NextResponse.json(
        { error: `Cash on Delivery is not supported for PIN ${data.deliveryPincode}. Please use UPI/Card/Net Banking.` },
        { status: 400 }
      );
    }

    const ruleRows = await db
      .select()
      .from(pricingRules)
      .where(eq(pricingRules.vehicleCategory, data.vehicleCategory))
      .limit(1);

    if (!ruleRows.length) {
      return NextResponse.json({ error: 'Invalid vehicle category.' }, { status: 400 });
    }

    // Server-side distance computation (Google Maps Geocoding/Routes if available, else corridor)
    let distanceKm = 0;
    let pickupCoords: { lat: number; lng: number } | null = null;
    let deliveryCoords: { lat: number; lng: number } | null = null;

    const apiKey = process.env.GOOGLE_MAPS_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (apiKey) {
      try {
        const [g1, g2] = await Promise.all([
          fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(`${data.pickupCity} ${data.pickupPincode}, India`)}&region=in&key=${apiKey}`).then((r) => r.json()),
          fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(`${data.deliveryCity} ${data.deliveryPincode}, India`)}&region=in&key=${apiKey}`).then((r) => r.json()),
        ]);
        const pLoc = g1?.results?.[0]?.geometry?.location;
        const dLoc = g2?.results?.[0]?.geometry?.location;
        if (pLoc && dLoc) {
          pickupCoords = { lat: pLoc.lat, lng: pLoc.lng };
          deliveryCoords = { lat: dLoc.lat, lng: dLoc.lng };
          const rRes = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Goog-Api-Key': apiKey,
              'X-Goog-FieldMask': 'routes.distanceMeters',
            },
            body: JSON.stringify({
              origin: { location: { latLng: { latitude: pLoc.lat, longitude: pLoc.lng } } },
              destination: { location: { latLng: { latitude: dLoc.lat, longitude: dLoc.lng } } },
              travelMode: 'DRIVE',
            }),
          });
          if (rRes.ok) {
            const rJson = await rRes.json();
            if (rJson?.routes?.[0]?.distanceMeters) {
              distanceKm = Math.max(5, Math.round(rJson.routes[0].distanceMeters / 1000));
            }
          }
        }
      } catch (err) {
        console.error('Server route distance fallback:', err);
      }
    }

    if (!distanceKm) {
      const corridor = estimateCityCorridor(data.pickupCity, data.deliveryCity);
      distanceKm = corridor.distanceKm;
      pickupCoords = pickupCoords || corridor.pickupCoords;
      deliveryCoords = deliveryCoords || corridor.deliveryCoords;
    }

    const quote = calculateShipmentQuote({
      weightKg: data.weightKg,
      lengthCm: data.lengthCm,
      widthCm: data.widthCm,
      heightCm: data.heightCm,
      distanceKm,
      deliverySpeed: data.deliverySpeed,
      insuranceSelected: data.insuranceSelected,
      codSelected: data.codSelected,
      rule: ruleRows[0],
    });

    const baseDays = Math.max(1, Math.ceil(distanceKm / 480));
    const addDays =
      data.deliverySpeed === 'same_day' ? 0 : data.deliverySpeed === 'express' ? Math.max(1, Math.ceil(baseDays * 0.6)) : baseDays + 1;

    const pickupDt = new Date(data.pickupDate);
    const etaDt = Number.isNaN(pickupDt.getTime()) ? new Date() : new Date(pickupDt);
    etaDt.setDate(etaDt.getDate() + addDays);
    const estimatedDeliveryDate = etaDt.toISOString().slice(0, 10);

    const trackingId = `LLX-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const inserted = await db
      .insert(shipments)
      .values({
        trackingId,
        customerUid: authed?.uid && authed.uid !== 'admin-root' ? authed.uid : null,
        customerEmail: data.customerEmail.trim().toLowerCase(),
        serviceSlug: data.serviceSlug,
        shipmentType: data.shipmentType,
        vehicleCategory: data.vehicleCategory,
        deliverySpeed: data.deliverySpeed,
        pickupCity: data.pickupCity.trim(),
        pickupState: data.pickupState.trim(),
        pickupPincode: data.pickupPincode,
        pickupAddress: data.pickupAddress.trim(),
        pickupLat: pickupCoords?.lat ?? null,
        pickupLng: pickupCoords?.lng ?? null,
        deliveryCity: data.deliveryCity.trim(),
        deliveryState: data.deliveryState.trim(),
        deliveryPincode: data.deliveryPincode,
        deliveryAddress: data.deliveryAddress.trim(),
        deliveryLat: deliveryCoords?.lat ?? null,
        deliveryLng: deliveryCoords?.lng ?? null,
        senderName: data.senderName.trim(),
        senderPhone: data.senderPhone.trim(),
        receiverName: data.receiverName.trim(),
        receiverPhone: data.receiverPhone.trim(),
        weightKg: quote.actualWeightKg,
        lengthCm: data.lengthCm,
        widthCm: data.widthCm,
        heightCm: data.heightCm,
        volumetricWeightKg: quote.volumetricWeightKg,
        distanceKm: quote.distanceKm,
        pickupDate: data.pickupDate,
        estimatedDeliveryDate,
        insuranceSelected: data.insuranceSelected,
        codSelected: data.codSelected,
        documentName: data.documentName || null,
        baseChargeInr: quote.baseChargeInr,
        distanceChargeInr: quote.distanceChargeInr,
        weightChargeInr: quote.weightChargeInr,
        addonsChargeInr: quote.addonsChargeInr,
        gstInr: quote.gstInr,
        totalAmountInr: quote.totalAmountInr,
        status: 'order_booked',
        paymentStatus: data.codSelected ? 'cod_pending' : 'pending',
      })
      .returning();

    const shipment = inserted[0];

    await db.insert(shipmentEvents).values({
      shipmentId: shipment.id,
      status: 'order_booked',
      locationLabel: `${pickupPinRow[0].hubName} (${data.pickupCity})`,
      remarks: `Consignment booked via ${data.serviceSlug}. Assigned to ${data.vehicleCategory} corridor.`,
      lat: pickupCoords?.lat ?? null,
      lng: pickupCoords?.lng ?? null,
      actorUid: authed?.uid || 'guest-checkout',
    });

    await dispatchNotification({
      userUid: authed?.uid && authed.uid !== 'admin-root' ? authed.uid : null,
      email: data.customerEmail,
      phone: data.senderPhone,
      title: `Shipment Booked: ${trackingId}`,
      message: `Your ${data.vehicleCategory} shipment from ${data.pickupCity} to ${data.deliveryCity} is confirmed. Total: ₹${quote.totalAmountInr.toLocaleString('en-IN')}.`,
      trackingId,
    });

    await logAudit({
      actorUid: authed?.uid || data.customerEmail,
      actorRole: authed?.role || 'customer',
      action: 'SHIPMENT_BOOKED',
      targetType: 'shipment',
      targetId: trackingId,
    });

    return NextResponse.json({ shipment, quote }, { status: 201 });
  } catch (err) {
    console.error('Shipments POST error:', err);
    return NextResponse.json({ error: 'Unable to create shipment booking.' }, { status: 500 });
  }
}
