import { NextRequest, NextResponse } from 'next/server';
import { asc, eq, ilike, or } from 'drizzle-orm';
import { db } from '@/src/db/index.ts';
import { ensureReferenceData } from '@/src/db/ensure-seed.ts';
import { serviceAreas } from '@/src/db/schema.ts';

export async function GET(req: NextRequest) {
  try {
    await ensureReferenceData();
    const { searchParams } = new URL(req.url);
    const pincode = searchParams.get('pincode')?.trim();
    const query = searchParams.get('query')?.trim();
    const list = searchParams.get('list');

    if (pincode) {
      if (!/^\d{6}$/.test(pincode)) {
        return NextResponse.json({ error: 'Please enter a valid 6-digit Indian PIN code.' }, { status: 400 });
      }
      const rows = await db
        .select()
        .from(serviceAreas)
        .where(eq(serviceAreas.pincode, pincode))
        .limit(1);

      if (!rows.length) {
        return NextResponse.json({
          serviceable: false,
          pincode,
          message: `PIN code ${pincode} is not currently configured in our active delivery hub list. Contact our 24x7 desk on 9354891393 for custom FTL charter coverage.`,
        });
      }

      const area = rows[0];
      return NextResponse.json({
        serviceable: area.pickupAvailable || area.deliveryAvailable,
        area,
      });
    }

    if (query) {
      const pattern = `%${query}%`;
      const rows = await db
        .select()
        .from(serviceAreas)
        .where(
          or(
            ilike(serviceAreas.pincode, pattern),
            ilike(serviceAreas.city, pattern),
            ilike(serviceAreas.state, pattern),
            ilike(serviceAreas.zone, pattern)
          )
        )
        .orderBy(asc(serviceAreas.city))
        .limit(40);
      return NextResponse.json({ areas: rows });
    }

    if (list === 'all') {
      const rows = await db.select().from(serviceAreas).orderBy(asc(serviceAreas.zone), asc(serviceAreas.city));
      return NextResponse.json({ areas: rows });
    }

    const rows = await db.select().from(serviceAreas).orderBy(asc(serviceAreas.city)).limit(100);
    return NextResponse.json({ areas: rows });
  } catch (err) {
    console.error('Serviceability GET error:', err);
    return NextResponse.json({ error: 'Unable to check PIN code serviceability.' }, { status: 500 });
  }
}
