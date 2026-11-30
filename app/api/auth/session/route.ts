import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/src/db/index.ts';
import { appSettings, drivers, users } from '@/src/db/schema.ts';
import {
  authenticateRequest,
  createSessionToken,
  hashPassword,
  logAudit,
  verifyPassword,
} from '@/src/lib/auth-server.ts';
import { checkRateLimit } from '@/src/lib/rate-limit.ts';
import { BRAND } from '@/src/lib/constants.ts';

export async function GET(req: NextRequest) {
  try {
    const user = await authenticateRequest(req);
    const adminHashSetting = await db
      .select()
      .from(appSettings)
      .where(eq(appSettings.key, 'admin_passcode_hash'))
      .limit(1);

    const adminEnvConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    const adminClaimed = adminEnvConfigured || adminHashSetting.length > 0;

    if (!user) {
      return NextResponse.json({
        authenticated: false,
        user: null,
        driver: null,
        adminClaimed,
      });
    }

    let dbUser = null;
    if (user.uid !== 'admin-root') {
      const rows = await db.select().from(users).where(eq(users.uid, user.uid)).limit(1);
      if (rows.length) {
        const { passwordHash: _p, resetTokenHash: _r, ...safeUser } = rows[0];
        dbUser = safeUser;
      }
    }

    const driverRows = await db.select().from(drivers).where(eq(drivers.userUid, user.uid)).limit(1);

    return NextResponse.json({
      authenticated: true,
      user: dbUser || user,
      driver: driverRows[0] || null,
      adminClaimed,
    });
  } catch (err) {
    console.error('Session GET error:', err);
    return NextResponse.json({ error: 'Failed to read session' }, { status: 500 });
  }
}

const registerSchema = z.object({
  action: z.literal('register'),
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(8).max(20),
  password: z.string().min(6).max(128),
  companyName: z.string().max(120).optional(),
  gstNumber: z.string().max(25).optional(),
});

const loginSchema = z.object({
  action: z.literal('login'),
  email: z.string().email(),
  password: z.string().min(1),
  expectedRole: z.enum(['customer', 'driver', 'any']).optional(),
});

const forgotSchema = z.object({
  action: z.literal('forgot_password'),
  email: z.string().email(),
});

const resetSchema = z.object({
  action: z.literal('reset_password'),
  email: z.string().email(),
  token: z.string().min(6),
  newPassword: z.string().min(6).max(128),
});

const adminPassSchema = z.object({
  action: z.enum(['admin_login', 'admin_claim']),
  passcode: z.string().min(6).max(128),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'unknown';
  if (!checkRateLimit(`auth:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: 'Too many authentication attempts. Please wait a minute.' }, { status: 429 });
  }

  try {
    const body = await req.json();

    if (body?.action === 'sync_firebase') {
      const authed = await authenticateRequest(req);
      if (!authed) {
        return NextResponse.json({ error: 'Invalid Firebase token' }, { status: 401 });
      }
      const driverRows = await db.select().from(drivers).where(eq(drivers.userUid, authed.uid)).limit(1);
      return NextResponse.json({ user: authed, driver: driverRows[0] || null });
    }

    if (body?.action === 'register') {
      const parsed = registerSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Please provide valid registration details (min 6 char password).' }, { status: 400 });
      }
      const email = parsed.data.email.trim().toLowerCase();
      const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (existing.length) {
        return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
      }

      const uid = `cust_${crypto.randomUUID()}`;
      const role = email === BRAND.ownerAdminEmail.toLowerCase() ? 'admin' : 'customer';
      const passwordHash = hashPassword(parsed.data.password);

      const inserted = await db
        .insert(users)
        .values({
          uid,
          email,
          name: parsed.data.name.trim(),
          phone: parsed.data.phone.trim(),
          role,
          passwordHash,
          companyName: parsed.data.companyName?.trim() || null,
          gstNumber: parsed.data.gstNumber?.trim() || null,
        })
        .returning();

      const u = inserted[0];
      const token = createSessionToken({
        uid: u.uid,
        email: u.email,
        role: u.role as 'customer' | 'driver' | 'admin',
        name: u.name,
      });

      await logAudit({
        actorUid: u.uid,
        actorRole: u.role,
        action: 'USER_REGISTERED',
        targetType: 'user',
        targetId: u.uid,
      });

      return NextResponse.json({
        token,
        user: { uid: u.uid, email: u.email, name: u.name, phone: u.phone, role: u.role },
      });
    }

    if (body?.action === 'login') {
      const parsed = loginSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Valid email and password are required.' }, { status: 400 });
      }
      const email = parsed.data.email.trim().toLowerCase();
      const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (!existing.length || !existing[0].passwordHash) {
        return NextResponse.json({ error: 'Invalid email or password (if you registered with Google, use Google Sign-In).' }, { status: 401 });
      }
      const u = existing[0];
      if (!verifyPassword(parsed.data.password, u.passwordHash!)) {
        return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
      }
      if (parsed.data.expectedRole === 'driver' && u.role !== 'driver' && u.role !== 'admin') {
        return NextResponse.json({ error: 'This account is not registered as a LuxLogix driver.' }, { status: 403 });
      }

      const token = createSessionToken({
        uid: u.uid,
        email: u.email,
        role: u.role as 'customer' | 'driver' | 'admin',
        name: u.name,
      });

      const driverRows = await db.select().from(drivers).where(eq(drivers.userUid, u.uid)).limit(1);
      return NextResponse.json({
        token,
        user: { uid: u.uid, email: u.email, name: u.name, phone: u.phone, role: u.role },
        driver: driverRows[0] || null,
      });
    }

    if (body?.action === 'forgot_password') {
      const parsed = forgotSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
      }
      const email = parsed.data.email.trim().toLowerCase();
      const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (!existing.length || !existing[0].passwordHash) {
        // Generic response avoids account enumeration
        return NextResponse.json({
          message: 'If an email/password account exists for this address, a password reset code has been generated.',
        });
      }
      const rawCode = crypto.randomInt(100000, 999999).toString();
      const tokenHash = crypto.createHash('sha256').update(rawCode).digest('hex');
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

      await db
        .update(users)
        .set({ resetTokenHash: tokenHash, resetTokenExpiresAt: expiresAt })
        .where(eq(users.uid, existing[0].uid));

      // If EMAIL_WEBHOOK_URL is configured, dispatch email; otherwise return demo-reset hint only if no email webhook exists
      const emailWebhook = process.env.EMAIL_WEBHOOK_URL;
      if (emailWebhook) {
        try {
          await fetch(emailWebhook, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              to: email,
              subject: 'LuxLogix Password Reset Code',
              body: `Your LuxLogix password reset code is ${rawCode}. Valid for 15 minutes.`,
            }),
          });
        } catch (err) {
          console.error('Reset email webhook failed:', err);
        }
        return NextResponse.json({
          message: 'Password reset code sent to your registered email address.',
        });
      }

      return NextResponse.json({
        message: 'Email provider webhook (EMAIL_WEBHOOK_URL) is not configured yet. Reset verification code generated for testing:',
        previewResetCode: rawCode,
      });
    }

    if (body?.action === 'reset_password') {
      const parsed = resetSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Provide email, 6-digit code, and new password (min 6 characters).' }, { status: 400 });
      }
      const email = parsed.data.email.trim().toLowerCase();
      const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (!existing.length || !existing[0].resetTokenHash || !existing[0].resetTokenExpiresAt) {
        return NextResponse.json({ error: 'Invalid or expired reset code.' }, { status: 400 });
      }
      const u = existing[0];
      if (u.resetTokenExpiresAt!.getTime() < Date.now()) {
        return NextResponse.json({ error: 'Reset code has expired. Please request a new one.' }, { status: 400 });
      }
      const submittedHash = crypto.createHash('sha256').update(parsed.data.token.trim()).digest('hex');
      if (submittedHash !== u.resetTokenHash) {
        return NextResponse.json({ error: 'Incorrect reset code.' }, { status: 400 });
      }

      await db
        .update(users)
        .set({
          passwordHash: hashPassword(parsed.data.newPassword),
          resetTokenHash: null,
          resetTokenExpiresAt: null,
        })
        .where(eq(users.uid, u.uid));

      return NextResponse.json({ message: 'Password updated successfully. You can now sign in.' });
    }

    if (body?.action === 'admin_claim' || body?.action === 'admin_login') {
      const parsed = adminPassSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'Admin passcode must be at least 6 characters.' }, { status: 400 });
      }

      const envPasscode = process.env.ADMIN_PASSCODE?.trim();
      const storedSetting = await db
        .select()
        .from(appSettings)
        .where(eq(appSettings.key, 'admin_passcode_hash'))
        .limit(1);

      if (body.action === 'admin_claim') {
        if (envPasscode || storedSetting.length > 0) {
          return NextResponse.json(
            { error: 'Administrator credentials are already configured. Please sign in.' },
            { status: 409 }
          );
        }
        const hashed = hashPassword(parsed.data.passcode);
        await db.insert(appSettings).values({ key: 'admin_passcode_hash', value: hashed });

        const token = createSessionToken({
          uid: 'admin-root',
          email: BRAND.email,
          role: 'admin',
          name: 'LuxLogix Administrator',
        });

        await logAudit({
          actorUid: 'admin-root',
          actorRole: 'admin',
          action: 'ADMIN_BOOTSTRAP_CLAIMED',
          targetType: 'system',
          targetId: 'admin_passcode_hash',
        });

        return NextResponse.json({
          token,
          user: { uid: 'admin-root', email: BRAND.email, name: 'LuxLogix Administrator', role: 'admin' },
        });
      }

      // admin_login
      let valid = false;
      if (envPasscode) {
        const a = Buffer.from(parsed.data.passcode);
        const b = Buffer.from(envPasscode);
        valid = a.length === b.length && crypto.timingSafeEqual(a, b);
      } else if (storedSetting.length > 0) {
        valid = verifyPassword(parsed.data.passcode, storedSetting[0].value);
      } else {
        return NextResponse.json({ error: 'Admin passcode not yet claimed. Use the setup form.' }, { status: 400 });
      }

      if (!valid) {
        return NextResponse.json({ error: 'Invalid administrator passcode.' }, { status: 401 });
      }

      const token = createSessionToken({
        uid: 'admin-root',
        email: BRAND.email,
        role: 'admin',
        name: 'LuxLogix Administrator',
      });

      await logAudit({
        actorUid: 'admin-root',
        actorRole: 'admin',
        action: 'ADMIN_LOGIN',
        targetType: 'system',
        targetId: 'admin-root',
      });

      return NextResponse.json({
        token,
        user: { uid: 'admin-root', email: BRAND.email, name: 'LuxLogix Administrator', role: 'admin' },
      });
    }

    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
  } catch (err) {
    console.error('Auth POST error:', err);
    return NextResponse.json({ error: 'Authentication service error' }, { status: 500 });
  }
}
