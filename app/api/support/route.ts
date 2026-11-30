import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/src/db/index.ts';
import { partnerApplications, supportTickets } from '@/src/db/schema.ts';
import { authenticateRequest } from '@/src/lib/auth-server.ts';
import { checkRateLimit } from '@/src/lib/rate-limit.ts';

const ticketSchema = z.object({
  type: z.literal('support_ticket'),
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(8).max(20),
  category: z.enum(['shipment_complaint', 'billing', 'partner_inquiry', 'general']),
  trackingId: z.string().max(40).optional(),
  subject: z.string().min(3).max(160),
  message: z.string().min(10).max(2000),
});

const partnerSchema = z.object({
  type: z.literal('partner_application'),
  companyName: z.string().min(2).max(120),
  contactName: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(8).max(20),
  city: z.string().min(2).max(100),
  state: z.string().min(2).max(80),
  partnershipType: z.enum(['franchise_hub', 'fleet_owner', 'enterprise_b2b', 'ecommerce_fulfillment']),
  monthlyVolume: z.string().min(2).max(80),
  notes: z.string().max(1000).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const authed = await authenticateRequest(req);
    if (!authed) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }
    const rows =
      authed.role === 'admin'
        ? await db.select().from(supportTickets).orderBy(desc(supportTickets.createdAt)).limit(100)
        : await db.select().from(supportTickets).where(eq(supportTickets.userUid, authed.uid)).orderBy(desc(supportTickets.createdAt));

    return NextResponse.json({ tickets: rows });
  } catch (err) {
    console.error('Support GET error:', err);
    return NextResponse.json({ error: 'Failed to load support tickets.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'unknown';
  if (!checkRateLimit(`support:${ip}`, 20, 60_000)) {
    return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
  }

  try {
    const authed = await authenticateRequest(req);
    const body = await req.json();

    if (body?.type === 'partner_application') {
      const parsed = partnerSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || 'Please complete all partner application fields.' },
          { status: 400 }
        );
      }
      const [created] = await db.insert(partnerApplications).values(parsed.data).returning();
      return NextResponse.json({ application: created }, { status: 201 });
    }

    const parsed = ticketSchema.safeParse({ ...body, type: 'support_ticket' });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please complete all support ticket fields.' },
        { status: 400 }
      );
    }

    const ticketNumber = `TKT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const [created] = await db
      .insert(supportTickets)
      .values({
        ticketNumber,
        userUid: authed?.uid && authed.uid !== 'admin-root' ? authed.uid : null,
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        category: parsed.data.category,
        trackingId: parsed.data.trackingId ? parsed.data.trackingId.toUpperCase() : null,
        subject: parsed.data.subject,
        message: parsed.data.message,
      })
      .returning();

    return NextResponse.json({ ticket: created }, { status: 201 });
  } catch (err) {
    console.error('Support POST error:', err);
    return NextResponse.json({ error: 'Unable to submit request.' }, { status: 500 });
  }
}
