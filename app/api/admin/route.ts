import { NextRequest, NextResponse } from 'next/server';
import { asc, desc, eq } from 'drizzle-orm';
import { db } from '@/src/db/index.ts';
import { ensureReferenceData } from '@/src/db/ensure-seed.ts';
import {
  auditLogs,
  drivers,
  partnerApplications,
  payments,
  pricingRules,
  serviceAreas,
  shipmentEvents,
  shipments,
  supportTickets,
  users,
  vehicles,
} from '@/src/db/schema.ts';
import { authenticateRequest, logAudit } from '@/src/lib/auth-server.ts';
import { dispatchNotification } from '@/src/lib/notify.ts';

async function requireAdmin(req: NextRequest) {
  const authed = await authenticateRequest(req);
  if (!authed || authed.role !== 'admin') {
    return null;
  }
  return authed;
}

export async function GET(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: 'Administrator authorization required.' }, { status: 403 });
    }

    await ensureReferenceData();

    const [
      allShipments,
      allDrivers,
      allVehicles,
      allCustomers,
      allAreas,
      allPricing,
      allPayments,
      allTickets,
      allPartners,
      recentAudits,
    ] = await Promise.all([
      db.select().from(shipments).orderBy(desc(shipments.createdAt)).limit(300),
      db.select().from(drivers).orderBy(desc(drivers.createdAt)),
      db.select().from(vehicles).orderBy(asc(vehicles.id)),
      db.select({ id: users.id, uid: users.uid, name: users.name, email: users.email, phone: users.phone, role: users.role, companyName: users.companyName, createdAt: users.createdAt }).from(users).orderBy(desc(users.createdAt)),
      db.select().from(serviceAreas).orderBy(asc(serviceAreas.zone), asc(serviceAreas.city)),
      db.select().from(pricingRules).orderBy(asc(pricingRules.id)),
      db.select().from(payments).orderBy(desc(payments.createdAt)).limit(200),
      db.select().from(supportTickets).orderBy(desc(supportTickets.createdAt)).limit(150),
      db.select().from(partnerApplications).orderBy(desc(partnerApplications.createdAt)).limit(100),
      db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(80),
    ]);

    const totalRevenueInr = allPayments
      .filter((p) => p.status === 'verified')
      .reduce((acc, p) => acc + p.amountInr - (p.refundAmountInr || 0), 0);

    const kpis = {
      totalBookings: allShipments.length,
      totalRevenueInr,
      activeShipments: allShipments.filter((s) =>
        ['pickup_scheduled', 'driver_assigned', 'shipment_picked_up', 'in_transit', 'reached_sorting_hub', 'out_for_delivery'].includes(
          s.status
        )
      ).length,
      deliveredOrders: allShipments.filter((s) => s.status === 'delivered').length,
      pendingOrders: allShipments.filter((s) => s.status === 'order_booked').length,
      cancelledOrders: allShipments.filter((s) => s.status === 'cancelled').length,
      registeredCustomers: allCustomers.filter((u) => u.role === 'customer').length,
      registeredDrivers: allDrivers.length,
    };

    return NextResponse.json({
      kpis,
      shipments: allShipments,
      drivers: allDrivers,
      vehicles: allVehicles,
      customers: allCustomers,
      serviceAreas: allAreas,
      pricingRules: allPricing,
      payments: allPayments,
      tickets: allTickets,
      partnerApplications: allPartners,
      auditLogs: recentAudits,
    });
  } catch (err) {
    console.error('Admin GET error:', err);
    return NextResponse.json({ error: 'Failed to load admin console.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: 'Administrator authorization required.' }, { status: 403 });
    }

    const body = await req.json();

    if (body?.action === 'add_service_area') {
      const pincode = String(body.pincode || '').trim();
      if (!/^\d{6}$/.test(pincode)) {
        return NextResponse.json({ error: 'Valid 6-digit PIN code required.' }, { status: 400 });
      }
      const [created] = await db
        .insert(serviceAreas)
        .values({
          pincode,
          city: String(body.city || '').trim(),
          state: String(body.state || '').trim(),
          zone: String(body.zone || 'North').trim(),
          hubName: String(body.hubName || `${body.city} Hub`).trim(),
          pickupAvailable: Boolean(body.pickupAvailable ?? true),
          deliveryAvailable: Boolean(body.deliveryAvailable ?? true),
          expressEligible: Boolean(body.expressEligible ?? true),
          codEligible: Boolean(body.codEligible ?? true),
          estimatedDaysBase: Number(body.estimatedDaysBase || 2),
        })
        .onConflictDoUpdate({
          target: serviceAreas.pincode,
          set: {
            city: String(body.city || '').trim(),
            state: String(body.state || '').trim(),
            zone: String(body.zone || 'North').trim(),
            hubName: String(body.hubName || `${body.city} Hub`).trim(),
            pickupAvailable: Boolean(body.pickupAvailable ?? true),
            deliveryAvailable: Boolean(body.deliveryAvailable ?? true),
            expressEligible: Boolean(body.expressEligible ?? true),
            codEligible: Boolean(body.codEligible ?? true),
          },
        })
        .returning();

      await logAudit({
        actorUid: admin.uid,
        actorRole: 'admin',
        action: 'SERVICE_AREA_SAVED',
        targetType: 'service_area',
        targetId: pincode,
      });

      return NextResponse.json({ serviceArea: created }, { status: 201 });
    }

    if (body?.action === 'add_vehicle') {
      const reg = String(body.registrationNumber || '').trim().toUpperCase();
      if (!reg) {
        return NextResponse.json({ error: 'Registration number required.' }, { status: 400 });
      }
      const [created] = await db
        .insert(vehicles)
        .values({
          registrationNumber: reg,
          category: String(body.category || 'Tata Ace'),
          capacityKg: Number(body.capacityKg || 750),
          volumeCft: Number(body.volumeCft || 150),
          baseRateInr: Number(body.baseRateInr || 550),
          perKmRateInr: Number(body.perKmRateInr || 20),
          status: 'available',
          currentCity: String(body.currentCity || 'New Delhi'),
        })
        .returning();

      await logAudit({
        actorUid: admin.uid,
        actorRole: 'admin',
        action: 'VEHICLE_ADDED',
        targetType: 'vehicle',
        targetId: reg,
      });

      return NextResponse.json({ vehicle: created }, { status: 201 });
    }

    return NextResponse.json({ error: 'Unsupported admin POST action.' }, { status: 400 });
  } catch (err) {
    console.error('Admin POST error:', err);
    return NextResponse.json({ error: 'Admin operation failed.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: 'Administrator authorization required.' }, { status: 403 });
    }

    const body = await req.json();

    if (body?.action === 'verify_driver') {
      const driverId = Number(body.driverId);
      const status = body.status === 'approved' ? 'approved' : 'rejected';
      const [updated] = await db
        .update(drivers)
        .set({
          verificationStatus: status,
          availabilityStatus: status === 'approved' ? 'available' : 'offline',
        })
        .where(eq(drivers.id, driverId))
        .returning();

      if (!updated) {
        return NextResponse.json({ error: 'Driver not found.' }, { status: 404 });
      }

      await dispatchNotification({
        userUid: updated.userUid,
        email: updated.email,
        phone: updated.mobile,
        title: `Driver Verification ${status === 'approved' ? 'Approved' : 'Declined'}`,
        message:
          status === 'approved'
            ? 'Your LuxLogix driver documents are verified. You can now go online and accept shipments.'
            : 'Your driver onboarding submission requires updated documents. Contact support at 9354891393.',
      });

      await logAudit({
        actorUid: admin.uid,
        actorRole: 'admin',
        action: `DRIVER_${status.toUpperCase()}`,
        targetType: 'driver',
        targetId: String(driverId),
      });

      return NextResponse.json({ driver: updated });
    }

    if (body?.action === 'assign_driver') {
      const shipmentId = Number(body.shipmentId);
      const driverId = Number(body.driverId);
      const vehicleId = body.vehicleId ? Number(body.vehicleId) : null;

      const [sRows, dRows] = await Promise.all([
        db.select().from(shipments).where(eq(shipments.id, shipmentId)).limit(1),
        db.select().from(drivers).where(eq(drivers.id, driverId)).limit(1),
      ]);

      if (!sRows.length || !dRows.length) {
        return NextResponse.json({ error: 'Shipment or driver not found.' }, { status: 404 });
      }
      if (dRows[0].verificationStatus !== 'approved') {
        return NextResponse.json({ error: 'Only approved drivers can be assigned.' }, { status: 400 });
      }

      const [updated] = await db
        .update(shipments)
        .set({
          assignedDriverId: driverId,
          assignedVehicleId: vehicleId,
          driverAcceptStatus: 'pending',
          status: 'driver_assigned',
          updatedAt: new Date(),
        })
        .where(eq(shipments.id, shipmentId))
        .returning();

      if (vehicleId) {
        await db
          .update(vehicles)
          .set({ status: 'assigned', assignedDriverId: driverId })
          .where(eq(vehicles.id, vehicleId));
      }

      await db.insert(shipmentEvents).values({
        shipmentId,
        status: 'driver_assigned',
        locationLabel: sRows[0].pickupCity,
        remarks: `Assigned to driver ${dRows[0].fullName} (${dRows[0].vehicleRegNumber}).`,
        actorUid: admin.uid,
      });

      await dispatchNotification({
        userUid: dRows[0].userUid,
        email: dRows[0].email,
        phone: dRows[0].mobile,
        title: `New Shipment Assigned: ${sRows[0].trackingId}`,
        message: `Pickup from ${sRows[0].pickupCity} to ${sRows[0].deliveryCity}. Review and accept in your Driver Dashboard.`,
        trackingId: sRows[0].trackingId,
      });

      await logAudit({
        actorUid: admin.uid,
        actorRole: 'admin',
        action: 'DRIVER_ASSIGNED',
        targetType: 'shipment',
        targetId: sRows[0].trackingId,
        metadata: `driverId=${driverId}`,
      });

      return NextResponse.json({ shipment: updated });
    }

    if (body?.action === 'update_shipment_status') {
      const shipmentId = Number(body.shipmentId);
      const status = String(body.status);
      const locationLabel = String(body.locationLabel || 'Sorting Hub');
      const remarks = String(body.remarks || `Status updated by operations control.`);

      const [updated] = await db
        .update(shipments)
        .set({ status, updatedAt: new Date() })
        .where(eq(shipments.id, shipmentId))
        .returning();

      if (!updated) {
        return NextResponse.json({ error: 'Shipment not found.' }, { status: 404 });
      }

      await db.insert(shipmentEvents).values({
        shipmentId,
        status,
        locationLabel,
        remarks,
        actorUid: admin.uid,
      });

      await dispatchNotification({
        userUid: updated.customerUid,
        email: updated.customerEmail,
        phone: updated.senderPhone,
        title: `Tracking Update: ${updated.trackingId}`,
        message: `${status.replace(/_/g, ' ').toUpperCase()} at ${locationLabel} — ${remarks}`,
        trackingId: updated.trackingId,
      });

      await logAudit({
        actorUid: admin.uid,
        actorRole: 'admin',
        action: 'SHIPMENT_STATUS_UPDATED',
        targetType: 'shipment',
        targetId: updated.trackingId,
        metadata: status,
      });

      return NextResponse.json({ shipment: updated });
    }

    if (body?.action === 'update_pricing') {
      const ruleId = Number(body.id);
      const [updated] = await db
        .update(pricingRules)
        .set({
          baseFareInr: Number(body.baseFareInr),
          perKmInr: Number(body.perKmInr),
          perKgInr: Number(body.perKgInr),
          expressMultiplier: Number(body.expressMultiplier),
          gstPercent: Number(body.gstPercent),
          updatedAt: new Date(),
        })
        .where(eq(pricingRules.id, ruleId))
        .returning();

      await logAudit({
        actorUid: admin.uid,
        actorRole: 'admin',
        action: 'PRICING_RULE_UPDATED',
        targetType: 'pricing_rule',
        targetId: String(ruleId),
      });

      return NextResponse.json({ rule: updated });
    }

    if (body?.action === 'toggle_service_area') {
      const areaId = Number(body.id);
      const [updated] = await db
        .update(serviceAreas)
        .set({
          pickupAvailable: Boolean(body.pickupAvailable),
          deliveryAvailable: Boolean(body.deliveryAvailable),
          expressEligible: Boolean(body.expressEligible),
          codEligible: Boolean(body.codEligible),
        })
        .where(eq(serviceAreas.id, areaId))
        .returning();

      await logAudit({
        actorUid: admin.uid,
        actorRole: 'admin',
        action: 'SERVICE_AREA_UPDATED',
        targetType: 'service_area',
        targetId: String(areaId),
      });

      return NextResponse.json({ serviceArea: updated });
    }

    if (body?.action === 'update_vehicle_status') {
      const vehicleId = Number(body.id);
      const status = String(body.status || 'available');
      const [updated] = await db
        .update(vehicles)
        .set({ status })
        .where(eq(vehicles.id, vehicleId))
        .returning();
      return NextResponse.json({ vehicle: updated });
    }

    if (body?.action === 'refund_payment') {
      const paymentId = Number(body.paymentId);
      const reason = String(body.reason || 'Approved refund by administrator');
      const rows = await db.select().from(payments).where(eq(payments.id, paymentId)).limit(1);
      if (!rows.length) {
        return NextResponse.json({ error: 'Payment not found.' }, { status: 404 });
      }
      const p = rows[0];
      const [updated] = await db
        .update(payments)
        .set({
          status: 'refunded',
          refundAmountInr: p.amountInr,
          refundReason: reason,
        })
        .where(eq(payments.id, paymentId))
        .returning();

      await db
        .update(shipments)
        .set({ paymentStatus: 'refunded', updatedAt: new Date() })
        .where(eq(shipments.id, p.shipmentId));

      await logAudit({
        actorUid: admin.uid,
        actorRole: 'admin',
        action: 'PAYMENT_REFUNDED',
        targetType: 'payment',
        targetId: p.invoiceNumber,
        metadata: reason,
      });

      return NextResponse.json({ payment: updated });
    }

    if (body?.action === 'reply_ticket') {
      const ticketId = Number(body.ticketId);
      const [updated] = await db
        .update(supportTickets)
        .set({
          status: String(body.status || 'resolved'),
          adminReply: String(body.adminReply || ''),
          updatedAt: new Date(),
        })
        .where(eq(supportTickets.id, ticketId))
        .returning();

      await logAudit({
        actorUid: admin.uid,
        actorRole: 'admin',
        action: 'TICKET_UPDATED',
        targetType: 'ticket',
        targetId: String(ticketId),
      });

      return NextResponse.json({ ticket: updated });
    }

    if (body?.action === 'update_partner_status') {
      const appId = Number(body.id);
      const [updated] = await db
        .update(partnerApplications)
        .set({ status: String(body.status || 'approved') })
        .where(eq(partnerApplications.id, appId))
        .returning();
      return NextResponse.json({ application: updated });
    }

    return NextResponse.json({ error: 'Unsupported admin PATCH action.' }, { status: 400 });
  } catch (err) {
    console.error('Admin PATCH error:', err);
    return NextResponse.json({ error: 'Admin update failed.' }, { status: 500 });
  }
}
