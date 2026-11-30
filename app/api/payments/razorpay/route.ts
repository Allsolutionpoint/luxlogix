import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/src/db/index.ts';
import { payments, shipmentEvents, shipments } from '@/src/db/schema.ts';
import { authenticateRequest, logAudit } from '@/src/lib/auth-server.ts';
import { dispatchNotification } from '@/src/lib/notify.ts';

const createOrderSchema = z.object({
  action: z.literal('create_order'),
  trackingId: z.string().min(4),
  method: z.enum(['upi', 'card', 'netbanking', 'wallet', 'cod']),
});

const verifyPaymentSchema = z.object({
  action: z.literal('verify_payment'),
  trackingId: z.string().min(4),
  method: z.enum(['upi', 'card', 'netbanking', 'wallet', 'cod', 'demo_razorpay']),
  razorpay_order_id: z.string().min(4),
  razorpay_payment_id: z.string().min(4),
  razorpay_signature: z.string().optional(),
  demoModeConfirm: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const authed = await authenticateRequest(req);
    const body = await req.json();

    if (body?.action === 'create_order') {
      const parsed = createOrderSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Invalid payment order request.' }, { status: 400 });
      }

      const sRows = await db
        .select()
        .from(shipments)
        .where(eq(shipments.trackingId, parsed.data.trackingId.trim().toUpperCase()))
        .limit(1);

      if (!sRows.length) {
        return NextResponse.json({ error: 'Shipment not found.' }, { status: 404 });
      }
      const shipment = sRows[0];

      if (shipment.paymentStatus === 'paid') {
        return NextResponse.json({ error: 'Shipment is already paid.' }, { status: 400 });
      }

      const invoiceNumber = `INV-LLX-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      if (parsed.data.method === 'cod') {
        if (!shipment.codSelected) {
          return NextResponse.json({ error: 'Cash on Delivery was not selected for this booking.' }, { status: 400 });
        }
        const [paymentRow] = await db
          .insert(payments)
          .values({
            shipmentId: shipment.id,
            trackingId: shipment.trackingId,
            customerUid: shipment.customerUid || authed?.uid || null,
            amountInr: shipment.totalAmountInr,
            method: 'cod',
            gatewayOrderId: `COD-${shipment.trackingId}`,
            status: 'cod_due',
            invoiceNumber,
          })
          .returning();

        await db
          .update(shipments)
          .set({ paymentStatus: 'cod_pending', updatedAt: new Date() })
          .where(eq(shipments.id, shipment.id));

        return NextResponse.json({
          mode: 'cod',
          payment: paymentRow,
          invoiceNumber,
          amountInr: shipment.totalAmountInr,
        });
      }

      const keyId = process.env.RAZORPAY_KEY_ID?.trim();
      const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

      if (keyId && keySecret) {
        const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: shipment.totalAmountInr * 100, // paise
            currency: 'INR',
            receipt: shipment.trackingId,
            notes: {
              trackingId: shipment.trackingId,
              pickupCity: shipment.pickupCity,
              deliveryCity: shipment.deliveryCity,
            },
          }),
        });

        if (!rzpRes.ok) {
          const errText = await rzpRes.text();
          console.error('Razorpay order creation failed:', errText);
          return NextResponse.json({ error: 'Razorpay order creation failed.' }, { status: 502 });
        }

        const rzpOrder = await rzpRes.json();
        await db.insert(payments).values({
          shipmentId: shipment.id,
          trackingId: shipment.trackingId,
          customerUid: shipment.customerUid || authed?.uid || null,
          amountInr: shipment.totalAmountInr,
          method: parsed.data.method,
          gatewayOrderId: rzpOrder.id,
          status: 'created',
          invoiceNumber,
        });

        return NextResponse.json({
          mode: 'razorpay_live',
          keyId,
          orderId: rzpOrder.id,
          amountPaise: shipment.totalAmountInr * 100,
          currency: 'INR',
          invoiceNumber,
        });
      }

      // Explicit Demo Mode when RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not configured
      const demoOrderId = `order_demo_${crypto.randomBytes(6).toString('hex')}`;
      await db.insert(payments).values({
        shipmentId: shipment.id,
        trackingId: shipment.trackingId,
        customerUid: shipment.customerUid || authed?.uid || null,
        amountInr: shipment.totalAmountInr,
        method: parsed.data.method,
        gatewayOrderId: demoOrderId,
        status: 'created',
        invoiceNumber,
      });

      return NextResponse.json({
        mode: 'demo_mode',
        orderId: demoOrderId,
        amountPaise: shipment.totalAmountInr * 100,
        currency: 'INR',
        invoiceNumber,
        notice: 'Demo Mode: RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are not configured in server secrets.',
      });
    }

    if (body?.action === 'verify_payment') {
      const parsed = verifyPaymentSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Invalid payment verification payload.' }, { status: 400 });
      }

      const data = parsed.data;
      const sRows = await db
        .select()
        .from(shipments)
        .where(eq(shipments.trackingId, data.trackingId.trim().toUpperCase()))
        .limit(1);

      if (!sRows.length) {
        return NextResponse.json({ error: 'Shipment not found.' }, { status: 404 });
      }
      const shipment = sRows[0];

      const pRows = await db
        .select()
        .from(payments)
        .where(eq(payments.gatewayOrderId, data.razorpay_order_id))
        .limit(1);

      if (!pRows.length) {
        return NextResponse.json({ error: 'Matching payment order not found.' }, { status: 404 });
      }
      const paymentRow = pRows[0];

      const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
      if (keySecret) {
        if (!data.razorpay_signature) {
          return NextResponse.json({ error: 'Missing Razorpay signature.' }, { status: 400 });
        }
        const expectedSig = crypto
          .createHmac('sha256', keySecret)
          .update(`${data.razorpay_order_id}|${data.razorpay_payment_id}`)
          .digest('hex');

        const sigBuf = Buffer.from(data.razorpay_signature);
        const expBuf = Buffer.from(expectedSig);
        if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
          await db.update(payments).set({ status: 'failed' }).where(eq(payments.id, paymentRow.id));
          return NextResponse.json({ error: 'Payment signature verification failed.' }, { status: 400 });
        }
      } else if (!data.demoModeConfirm || !data.razorpay_order_id.startsWith('order_demo_')) {
        return NextResponse.json({ error: 'Live payment verification requires RAZORPAY_KEY_SECRET.' }, { status: 400 });
      }

      await db
        .update(payments)
        .set({
          gatewayPaymentId: data.razorpay_payment_id,
          gatewaySignature: data.razorpay_signature || 'demo_verified',
          status: 'verified',
        })
        .where(eq(payments.id, paymentRow.id));

      await db
        .update(shipments)
        .set({
          paymentStatus: 'paid',
          status: shipment.status === 'order_booked' ? 'pickup_scheduled' : shipment.status,
          updatedAt: new Date(),
        })
        .where(eq(shipments.id, shipment.id));

      if (shipment.status === 'order_booked') {
        await db.insert(shipmentEvents).values({
          shipmentId: shipment.id,
          status: 'pickup_scheduled',
          locationLabel: `${shipment.pickupCity} Dispatch`,
          remarks: `Payment verified (${paymentRow.invoiceNumber}). Pickup slot scheduled.`,
          actorUid: authed?.uid || 'payment-gateway',
        });
      }

      await dispatchNotification({
        userUid: shipment.customerUid,
        email: shipment.customerEmail,
        phone: shipment.senderPhone,
        title: `Payment Receipt: ${paymentRow.invoiceNumber}`,
        message: `₹${shipment.totalAmountInr.toLocaleString('en-IN')} verified for tracking ID ${shipment.trackingId}.`,
        trackingId: shipment.trackingId,
      });

      await logAudit({
        actorUid: authed?.uid || shipment.customerEmail,
        actorRole: authed?.role || 'customer',
        action: keySecret ? 'PAYMENT_VERIFIED_RAZORPAY' : 'PAYMENT_VERIFIED_DEMO',
        targetType: 'payment',
        targetId: paymentRow.invoiceNumber,
      });

      return NextResponse.json({
        verified: true,
        invoiceNumber: paymentRow.invoiceNumber,
        trackingId: shipment.trackingId,
        amountInr: shipment.totalAmountInr,
        mode: keySecret ? 'razorpay_live' : 'demo_mode',
      });
    }

    return NextResponse.json({ error: 'Unsupported payment action.' }, { status: 400 });
  } catch (err) {
    console.error('Payments POST error:', err);
    return NextResponse.json({ error: 'Payment processing error.' }, { status: 500 });
  }
}
