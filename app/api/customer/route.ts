import { NextRequest, NextResponse } from 'next/server';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/src/db/index.ts';
import { notifications, payments, savedAddresses, supportTickets, users } from '@/src/db/schema.ts';
import { authenticateRequest } from '@/src/lib/auth-server.ts';

const addressSchema = z.object({
  label: z.string().min(2).max(60),
  contactName: z.string().min(2).max(100),
  contactPhone: z.string().min(8).max(20),
  addressLine: z.string().min(5).max(300),
  city: z.string().min(2).max(100),
  state: z.string().min(2).max(80),
  pincode: z.string().regex(/^\d{6}$/),
});

export async function GET(req: NextRequest) {
  try {
    const authed = await authenticateRequest(req);
    if (!authed) {
      return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
    }

    const [profileRows, addressRows, paymentRows, notifRows, ticketRows] = await Promise.all([
      db.select().from(users).where(eq(users.uid, authed.uid)).limit(1),
      db.select().from(savedAddresses).where(eq(savedAddresses.userUid, authed.uid)).orderBy(desc(savedAddresses.createdAt)),
      db.select().from(payments).where(eq(payments.customerUid, authed.uid)).orderBy(desc(payments.createdAt)),
      db.select().from(notifications).where(eq(notifications.userUid, authed.uid)).orderBy(desc(notifications.createdAt)).limit(30),
      db.select().from(supportTickets).where(eq(supportTickets.userUid, authed.uid)).orderBy(desc(supportTickets.createdAt)),
    ]);

    const profile = profileRows[0]
      ? {
          uid: profileRows[0].uid,
          email: profileRows[0].email,
          name: profileRows[0].name,
          phone: profileRows[0].phone,
          companyName: profileRows[0].companyName,
          gstNumber: profileRows[0].gstNumber,
          role: profileRows[0].role,
        }
      : authed;

    return NextResponse.json({
      profile,
      savedAddresses: addressRows,
      payments: paymentRows,
      notifications: notifRows,
      tickets: ticketRows,
    });
  } catch (err) {
    console.error('Customer GET error:', err);
    return NextResponse.json({ error: 'Unable to load customer dashboard data.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authed = await authenticateRequest(req);
    if (!authed) {
      return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
    }

    const body = await req.json();
    if (body?.action === 'add_address') {
      const parsed = addressSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Invalid address fields (6-digit PIN required).' }, { status: 400 });
      }
      const [created] = await db
        .insert(savedAddresses)
        .values({
          userUid: authed.uid,
          ...parsed.data,
        })
        .returning();
      return NextResponse.json({ address: created }, { status: 201 });
    }

    return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
  } catch (err) {
    console.error('Customer POST error:', err);
    return NextResponse.json({ error: 'Failed to save customer item.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const authed = await authenticateRequest(req);
    if (!authed) {
      return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
    }

    const body = await req.json();
    if (body?.action === 'update_profile') {
      await db
        .update(users)
        .set({
          name: String(body.name || authed.name).slice(0, 100),
          phone: body.phone ? String(body.phone).slice(0, 20) : null,
          companyName: body.companyName ? String(body.companyName).slice(0, 120) : null,
          gstNumber: body.gstNumber ? String(body.gstNumber).toUpperCase().slice(0, 25) : null,
        })
        .where(eq(users.uid, authed.uid));
      return NextResponse.json({ ok: true });
    }

    if (body?.action === 'mark_notifications_read') {
      await db.update(notifications).set({ isRead: true }).where(eq(notifications.userUid, authed.uid));
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
  } catch (err) {
    console.error('Customer PATCH error:', err);
    return NextResponse.json({ error: 'Failed to update profile.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const authed = await authenticateRequest(req);
    if (!authed) {
      return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
    }
    const { searchParams } = new URL(req.url);
    const addressId = Number(searchParams.get('addressId'));
    if (!Number.isFinite(addressId)) {
      return NextResponse.json({ error: 'Valid addressId required.' }, { status: 400 });
    }
    await db
      .delete(savedAddresses)
      .where(and(eq(savedAddresses.id, addressId), eq(savedAddresses.userUid, authed.uid)));

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Customer DELETE error:', err);
    return NextResponse.json({ error: 'Failed to remove address.' }, { status: 500 });
  }
}
