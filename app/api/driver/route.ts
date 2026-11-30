import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/src/db/index.ts';
import { drivers, shipmentEvents, shipments, users, vehicles } from '@/src/db/schema.ts';
import { authenticateRequest, createSessionToken, hashPassword, logAudit } from '@/src/lib/auth-server.ts';
import { dispatchNotification } from '@/src/lib/notify.ts';

const driverRegisterSchema = z.object({
  fullName: z.string().min(2).max(100),
  mobile: z.string().min(8).max(20),
  email: z.string().email(),
  password: z.string().min(6).max(128).optional(),
  address: z.string().min(5).max(300),
  city: z.string().min(2).max(100),
  state: z.string().min(2).max(80),
  licenceNumber: z.string().min(5).max(40),
  vehicleType: z.string().min(2).max(60),
  vehicleRegNumber: z.string().min(4).max(30),
  idDocumentRef: z.string().min(4).max(40),
  licenceDocName: z.string().max(160).optional(),
  vehicleDocName: z.string().max(160).optional(),
  profilePhotoName: z.string().max(160).optional(),
});

function maskSensitiveId(raw: string): string {
  const clean = raw.replace(/\s+/g, '').toUpperCase();
  if (clean.length <= 4) return 'XXXX';
  return `${'X'.repeat(clean.length - 4)}${clean.slice(-4)}`;
}

export async function GET(req: NextRequest) {
  try {
    const authed = await authenticateRequest(req);
    if (!authed) {
      return NextResponse.json({ error: 'Driver login required.' }, { status: 401 });
    }

    const dRows = await db.select().from(drivers).where(eq(drivers.userUid, authed.uid)).limit(1);
    if (!dRows.length) {
      return NextResponse.json({ registered: false, driver: null, orders: [] });
    }

    const driver = dRows[0];
    const assignedOrders = await db
      .select()
      .from(shipments)
      .where(eq(shipments.assignedDriverId, driver.id))
      .orderBy(desc(shipments.updatedAt));

    const completedCount = assignedOrders.filter((o) => o.status === 'delivered').length;
    const pendingCount = assignedOrders.filter((o) => !['delivered', 'cancelled'].includes(o.status)).length;

    return NextResponse.json({
      registered: true,
      driver,
      orders: assignedOrders,
      stats: {
        completedCount,
        pendingCount,
        totalEarningsInr: driver.totalEarningsInr,
      },
    });
  } catch (err) {
    console.error('Driver GET error:', err);
    return NextResponse.json({ error: 'Failed to load driver dashboard.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authed = await authenticateRequest(req);
    const body = await req.json();
    const parsed = driverRegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please complete all required driver registration fields.' },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const email = data.email.trim().toLowerCase();

    let uid = authed?.uid && authed.uid !== 'admin-root' ? authed.uid : '';
    let issuedToken: string | null = null;

    if (!uid) {
      const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (existingUser.length) {
        return NextResponse.json(
          { error: 'An account with this email already exists. Please sign in first before completing driver onboarding.' },
          { status: 409 }
        );
      }
      if (!data.password || data.password.length < 6) {
        return NextResponse.json({ error: 'Please create a password (min 6 characters) for your driver account.' }, { status: 400 });
      }
      uid = `drv_${crypto.randomUUID()}`;
      await db.insert(users).values({
        uid,
        email,
        name: data.fullName.trim(),
        phone: data.mobile.trim(),
        role: 'driver',
        passwordHash: hashPassword(data.password),
      });
      issuedToken = createSessionToken({
        uid,
        email,
        role: 'driver',
        name: data.fullName.trim(),
      });
    } else {
      await db.update(users).set({ role: 'driver', phone: data.mobile.trim() }).where(eq(users.uid, uid));
    }

    const existingDriver = await db.select().from(drivers).where(eq(drivers.userUid, uid)).limit(1);
    if (existingDriver.length) {
      return NextResponse.json({ error: 'Driver profile is already registered for this account.' }, { status: 409 });
    }

    const [createdDriver] = await db
      .insert(drivers)
      .values({
        userUid: uid,
        fullName: data.fullName.trim(),
        mobile: data.mobile.trim(),
        email,
        address: data.address.trim(),
        city: data.city.trim(),
        state: data.state.trim(),
        licenceNumber: data.licenceNumber.trim().toUpperCase(),
        vehicleType: data.vehicleType,
        vehicleRegNumber: data.vehicleRegNumber.trim().toUpperCase(),
        idDocumentRef: maskSensitiveId(data.idDocumentRef),
        licenceDocName: data.licenceDocName || 'licence-submitted.pdf',
        vehicleDocName: data.vehicleDocName || 'rc-insurance-submitted.pdf',
        profilePhotoName: data.profilePhotoName || 'driver-photo.jpg',
        verificationStatus: 'pending',
        availabilityStatus: 'offline',
      })
      .returning();

    // Also register driver vehicle in fleet table if not already present
    await db
      .insert(vehicles)
      .values({
        registrationNumber: data.vehicleRegNumber.trim().toUpperCase(),
        category: data.vehicleType,
        capacityKg: 1500,
        volumeCft: 240,
        baseRateInr: 750,
        perKmRateInr: 24,
        status: 'available',
        assignedDriverId: createdDriver.id,
        currentCity: data.city.trim(),
      })
      .onConflictDoNothing();

    await logAudit({
      actorUid: uid,
      actorRole: 'driver',
      action: 'DRIVER_REGISTERED',
      targetType: 'driver',
      targetId: String(createdDriver.id),
    });

    return NextResponse.json({ driver: createdDriver, token: issuedToken }, { status: 201 });
  } catch (err) {
    console.error('Driver POST error:', err);
    return NextResponse.json({ error: 'Failed to submit driver application.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const authed = await authenticateRequest(req);
    if (!authed) {
      return NextResponse.json({ error: 'Driver login required.' }, { status: 401 });
    }

    const dRows = await db.select().from(drivers).where(eq(drivers.userUid, authed.uid)).limit(1);
    if (!dRows.length) {
      return NextResponse.json({ error: 'Driver profile not found.' }, { status: 404 });
    }
    const driver = dRows[0];
    const body = await req.json();

    if (body?.action === 'availability') {
      if (driver.verificationStatus !== 'approved') {
        return NextResponse.json({ error: 'Account must be approved by Admin before going online.' }, { status: 403 });
      }
      const nextStatus = body.status === 'available' ? 'available' : 'offline';
      const [updated] = await db
        .update(drivers)
        .set({ availabilityStatus: nextStatus })
        .where(eq(drivers.id, driver.id))
        .returning();
      return NextResponse.json({ driver: updated });
    }

    if (body?.action === 'gps_consent') {
      const consent = Boolean(body.consent);
      const [updated] = await db
        .update(drivers)
        .set({
          gpsConsent: consent,
          currentLat: consent ? driver.currentLat : null,
          currentLng: consent ? driver.currentLng : null,
          lastLocationAt: consent ? driver.lastLocationAt : null,
        })
        .where(eq(drivers.id, driver.id))
        .returning();
      return NextResponse.json({ driver: updated });
    }

    if (body?.action === 'gps_ping') {
      if (driver.verificationStatus !== 'approved') {
        return NextResponse.json({ error: 'Driver must be approved to share GPS.' }, { status: 403 });
      }
      if (!driver.gpsConsent) {
        return NextResponse.json({ error: 'GPS sharing requires explicit driver consent.' }, { status: 403 });
      }

      // Check driver has at least one active assigned delivery
      const assigned = await db
        .select()
        .from(shipments)
        .where(eq(shipments.assignedDriverId, driver.id));
      const activeDelivery = assigned.find((s) =>
        ['driver_assigned', 'shipment_picked_up', 'in_transit', 'reached_sorting_hub', 'out_for_delivery'].includes(
          s.status
        ) && s.driverAcceptStatus === 'accepted'
      );

      if (!activeDelivery) {
        return NextResponse.json(
          { error: 'GPS location sharing is only permitted while on an active accepted delivery.' },
          { status: 400 }
        );
      }

      const lat = Number(body.lat);
      const lng = Number(body.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        return NextResponse.json({ error: 'Invalid GPS coordinates.' }, { status: 400 });
      }

      const [updated] = await db
        .update(drivers)
        .set({
          currentLat: lat,
          currentLng: lng,
          lastLocationAt: new Date(),
        })
        .where(eq(drivers.id, driver.id))
        .returning();

      return NextResponse.json({ driver: updated });
    }

    if (body?.action === 'job_action') {
      const shipmentId = Number(body.shipmentId);
      const decision = body.decision === 'accept' ? 'accepted' : 'rejected';
      const sRows = await db.select().from(shipments).where(eq(shipments.id, shipmentId)).limit(1);
      if (!sRows.length || sRows[0].assignedDriverId !== driver.id) {
        return NextResponse.json({ error: 'Assigned order not found.' }, { status: 404 });
      }

      const s = sRows[0];
      if (decision === 'rejected') {
        await db
          .update(shipments)
          .set({
            assignedDriverId: null,
            driverAcceptStatus: 'rejected',
            status: 'pickup_scheduled',
            updatedAt: new Date(),
          })
          .where(eq(shipments.id, s.id));
        await db.insert(shipmentEvents).values({
          shipmentId: s.id,
          status: 'pickup_scheduled',
          locationLabel: s.pickupCity,
          remarks: `Driver ${driver.fullName} declined assignment. Returning to dispatch pool.`,
          actorUid: authed.uid,
        });
      } else {
        await db
          .update(shipments)
          .set({
            driverAcceptStatus: 'accepted',
            updatedAt: new Date(),
          })
          .where(eq(shipments.id, s.id));
        await db
          .update(drivers)
          .set({ availabilityStatus: 'on_delivery' })
          .where(eq(drivers.id, driver.id));
        await db.insert(shipmentEvents).values({
          shipmentId: s.id,
          status: 'driver_assigned',
          locationLabel: s.pickupCity,
          remarks: `Driver ${driver.fullName} (${driver.vehicleRegNumber}) accepted pickup assignment.`,
          actorUid: authed.uid,
        });
      }

      return NextResponse.json({ ok: true, decision });
    }

    if (body?.action === 'update_status') {
      const shipmentId = Number(body.shipmentId);
      const nextStatus = String(body.status);
      const allowed = ['shipment_picked_up', 'in_transit', 'reached_sorting_hub', 'out_for_delivery', 'delivered'];
      if (!allowed.includes(nextStatus)) {
        return NextResponse.json({ error: 'Invalid delivery milestone status.' }, { status: 400 });
      }

      const sRows = await db.select().from(shipments).where(eq(shipments.id, shipmentId)).limit(1);
      if (!sRows.length || sRows[0].assignedDriverId !== driver.id) {
        return NextResponse.json({ error: 'Shipment not assigned to you.' }, { status: 404 });
      }
      const s = sRows[0];

      const podDocumentName = body.podDocumentName ? String(body.podDocumentName).slice(0, 160) : s.podDocumentName;
      const locationLabel = String(body.locationLabel || (nextStatus === 'delivered' ? s.deliveryCity : driver.city)).slice(0, 120);
      const remarks = String(body.remarks || `Milestone updated by driver ${driver.fullName}`).slice(0, 240);

      await db
        .update(shipments)
        .set({
          status: nextStatus,
          podDocumentName,
          paymentStatus: nextStatus === 'delivered' && s.codSelected ? 'paid' : s.paymentStatus,
          updatedAt: new Date(),
        })
        .where(eq(shipments.id, s.id));

      await db.insert(shipmentEvents).values({
        shipmentId: s.id,
        status: nextStatus,
        locationLabel,
        remarks,
        lat: driver.gpsConsent ? driver.currentLat : null,
        lng: driver.gpsConsent ? driver.currentLng : null,
        actorUid: authed.uid,
      });

      if (nextStatus === 'delivered') {
        const driverPayout = Math.round(s.totalAmountInr * 0.72);
        await db
          .update(drivers)
          .set({
            totalEarningsInr: driver.totalEarningsInr + driverPayout,
            availabilityStatus: 'available',
            currentLat: null,
            currentLng: null,
          })
          .where(eq(drivers.id, driver.id));
      }

      await dispatchNotification({
        userUid: s.customerUid,
        email: s.customerEmail,
        phone: s.receiverPhone,
        title: `Shipment Update: ${s.trackingId}`,
        message: `Status changed to ${nextStatus.replace(/_/g, ' ')} at ${locationLabel}.`,
        trackingId: s.trackingId,
      });

      return NextResponse.json({ ok: true, status: nextStatus });
    }

    return NextResponse.json({ error: 'Invalid driver action.' }, { status: 400 });
  } catch (err) {
    console.error('Driver PATCH error:', err);
    return NextResponse.json({ error: 'Failed to update driver state.' }, { status: 500 });
  }
}
