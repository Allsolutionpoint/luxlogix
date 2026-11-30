import { NextRequest, NextResponse } from 'next/server';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/src/db/index.ts';
import { drivers, shipmentEvents, shipments, vehicles } from '@/src/db/schema.ts';
import { authenticateRequest, logAudit } from '@/src/lib/auth-server.ts';
import { dispatchNotification } from '@/src/lib/notify.ts';

const ACTIVE_GPS_STATUSES = new Set([
  'shipment_picked_up',
  'in_transit',
  'reached_sorting_hub',
  'out_for_delivery',
]);

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ trackingId: string }> }
) {
  try {
    const { trackingId } = await context.params;
    const cleanId = decodeURIComponent(trackingId).trim().toUpperCase();

    const rows = await db
      .select()
      .from(shipments)
      .where(eq(shipments.trackingId, cleanId))
      .limit(1);

    if (!rows.length) {
      return NextResponse.json(
        { error: `No consignment found for tracking ID "${cleanId}". Please verify the airway bill number.` },
        { status: 404 }
      );
    }

    const s = rows[0];
    const events = await db
      .select()
      .from(shipmentEvents)
      .where(eq(shipmentEvents.shipmentId, s.id))
      .orderBy(asc(shipmentEvents.createdAt));

    let driverSummary: {
      fullName: string;
      vehicleType: string;
      vehicleRegNumber: string;
      gpsActive: boolean;
      currentLat: number | null;
      currentLng: number | null;
      lastLocationAt: Date | null;
    } | null = null;

    if (s.assignedDriverId) {
      const dRows = await db.select().from(drivers).where(eq(drivers.id, s.assignedDriverId)).limit(1);
      if (dRows.length) {
        const d = dRows[0];
        const gpsActive =
          Boolean(d.gpsConsent) &&
          ACTIVE_GPS_STATUSES.has(s.status) &&
          typeof d.currentLat === 'number' &&
          typeof d.currentLng === 'number';

        driverSummary = {
          fullName: d.fullName,
          vehicleType: d.vehicleType,
          vehicleRegNumber: d.vehicleRegNumber,
          gpsActive,
          currentLat: gpsActive ? d.currentLat : null,
          currentLng: gpsActive ? d.currentLng : null,
          lastLocationAt: gpsActive ? d.lastLocationAt : null,
        };
      }
    }

    let vehicleSummary = null;
    if (s.assignedVehicleId) {
      const vRows = await db.select().from(vehicles).where(eq(vehicles.id, s.assignedVehicleId)).limit(1);
      if (vRows.length) {
        vehicleSummary = {
          registrationNumber: vRows[0].registrationNumber,
          category: vRows[0].category,
          capacityKg: vRows[0].capacityKg,
          currentCity: vRows[0].currentCity,
        };
      }
    }

    return NextResponse.json({
      shipment: {
        trackingId: s.trackingId,
        serviceSlug: s.serviceSlug,
        shipmentType: s.shipmentType,
        vehicleCategory: s.vehicleCategory,
        deliverySpeed: s.deliverySpeed,
        status: s.status,
        paymentStatus: s.paymentStatus,
        pickupCity: s.pickupCity,
        pickupState: s.pickupState,
        pickupPincode: s.pickupPincode,
        pickupLat: s.pickupLat,
        pickupLng: s.pickupLng,
        deliveryCity: s.deliveryCity,
        deliveryState: s.deliveryState,
        deliveryPincode: s.deliveryPincode,
        deliveryLat: s.deliveryLat,
        deliveryLng: s.deliveryLng,
        weightKg: s.weightKg,
        volumetricWeightKg: s.volumetricWeightKg,
        distanceKm: s.distanceKm,
        pickupDate: s.pickupDate,
        estimatedDeliveryDate: s.estimatedDeliveryDate,
        totalAmountInr: s.totalAmountInr,
        podDocumentName: s.podDocumentName,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
      },
      driver: driverSummary,
      vehicle: vehicleSummary,
      events,
    });
  } catch (err) {
    console.error('Tracking GET error:', err);
    return NextResponse.json({ error: 'Unable to fetch shipment tracking details.' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ trackingId: string }> }
) {
  try {
    const authed = await authenticateRequest(req);
    if (!authed) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const { trackingId } = await context.params;
    const cleanId = decodeURIComponent(trackingId).trim().toUpperCase();
    const body = await req.json();

    const rows = await db
      .select()
      .from(shipments)
      .where(eq(shipments.trackingId, cleanId))
      .limit(1);

    if (!rows.length) {
      return NextResponse.json({ error: 'Shipment not found.' }, { status: 404 });
    }

    const s = rows[0];

    if (body?.action === 'cancel') {
      if (authed.role !== 'admin' && s.customerUid !== authed.uid) {
        return NextResponse.json({ error: 'You are not authorized to cancel this shipment.' }, { status: 403 });
      }
      if (!['order_booked', 'pickup_scheduled'].includes(s.status)) {
        return NextResponse.json(
          { error: 'Shipment cannot be cancelled after driver pickup has begun.' },
          { status: 400 }
        );
      }

      const reason = String(body.reason || 'Cancelled by customer').slice(0, 200);
      await db
        .update(shipments)
        .set({
          status: 'cancelled',
          cancellationReason: reason,
          updatedAt: new Date(),
        })
        .where(eq(shipments.id, s.id));

      await db.insert(shipmentEvents).values({
        shipmentId: s.id,
        status: 'cancelled',
        locationLabel: s.pickupCity,
        remarks: reason,
        actorUid: authed.uid,
      });

      await dispatchNotification({
        userUid: s.customerUid,
        email: s.customerEmail,
        phone: s.senderPhone,
        title: `Shipment Cancelled: ${s.trackingId}`,
        message: `Your shipment has been cancelled (${reason}). Any prepaid amount is eligible for refund review.`,
        trackingId: s.trackingId,
      });

      await logAudit({
        actorUid: authed.uid,
        actorRole: authed.role,
        action: 'SHIPMENT_CANCELLED',
        targetType: 'shipment',
        targetId: s.trackingId,
        metadata: reason,
      });

      return NextResponse.json({ ok: true, status: 'cancelled' });
    }

    return NextResponse.json({ error: 'Invalid shipment update action.' }, { status: 400 });
  } catch (err) {
    console.error('Shipment PATCH error:', err);
    return NextResponse.json({ error: 'Failed to update shipment.' }, { status: 500 });
  }
}
