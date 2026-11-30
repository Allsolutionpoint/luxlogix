import crypto from 'crypto';
import { NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/src/db/index.ts';
import { auditLogs, users } from '@/src/db/schema.ts';
import { adminAuth } from '@/src/lib/firebase-admin.ts';
import { BRAND } from '@/src/lib/constants.ts';

declare global {
  var _luxlogixSessionSecret: string | undefined;
}

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  if (!global._luxlogixSessionSecret) {
    global._luxlogixSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return global._luxlogixSessionSecret;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export interface SessionPayload {
  uid: string;
  email: string;
  role: 'customer' | 'driver' | 'admin';
  name: string;
  exp: number;
}

export function createSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
  const full: SessionPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const data = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(data).digest('base64url');
  return `llx.${data}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token.startsWith('llx.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, data, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', getSessionSecret()).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export interface AuthenticatedUser {
  uid: string;
  email: string;
  name: string;
  role: 'customer' | 'driver' | 'admin';
}

export async function authenticateRequest(req: NextRequest): Promise<AuthenticatedUser | null> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  // 1. Check custom HMAC session token
  if (token.startsWith('llx.')) {
    const session = verifySessionToken(token);
    if (!session) return null;
    if (session.uid === 'admin-root') {
      return {
        uid: 'admin-root',
        email: session.email,
        name: session.name,
        role: 'admin',
      };
    }
    try {
      const existing = await db.select().from(users).where(eq(users.uid, session.uid)).limit(1);
      if (!existing.length) return null;
      const u = existing[0];
      return {
        uid: u.uid,
        email: u.email,
        name: u.name,
        role: u.role as 'customer' | 'driver' | 'admin',
      };
    } catch {
      return null;
    }
  }

  // 2. Verify Firebase ID Token
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = (decoded.email || '').toLowerCase();
    const name = decoded.name || email.split('@')[0] || 'LuxLogix User';
    const isOwnerAdmin = email === BRAND.ownerAdminEmail.toLowerCase();

    const existing = await db.select().from(users).where(eq(users.uid, decoded.uid)).limit(1);
    if (existing.length) {
      const u = existing[0];
      const resolvedRole = isOwnerAdmin ? 'admin' : (u.role as 'customer' | 'driver' | 'admin');
      if (isOwnerAdmin && u.role !== 'admin') {
        await db.update(users).set({ role: 'admin' }).where(eq(users.uid, u.uid));
      }
      return { uid: u.uid, email: u.email, name: u.name, role: resolvedRole };
    }

    // Check if user exists by email (e.g., pre-registered driver/customer)
    if (email) {
      const byEmail = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (byEmail.length) {
        const u = byEmail[0];
        return {
          uid: u.uid,
          email: u.email,
          name: u.name,
          role: isOwnerAdmin ? 'admin' : (u.role as 'customer' | 'driver' | 'admin'),
        };
      }
    }

    const inserted = await db
      .insert(users)
      .values({
        uid: decoded.uid,
        email: email || `${decoded.uid}@luxlogix.co`,
        name,
        role: isOwnerAdmin ? 'admin' : 'customer',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { name },
      })
      .returning();

    const created = inserted[0];
    return {
      uid: created.uid,
      email: created.email,
      name: created.name,
      role: created.role as 'customer' | 'driver' | 'admin',
    };
  } catch (err) {
    console.error('Auth verification failed:', err);
    return null;
  }
}

export async function logAudit(params: {
  actorUid: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  metadata?: string;
}) {
  try {
    await db.insert(auditLogs).values({
      actorUid: params.actorUid,
      actorRole: params.actorRole,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId,
      metadata: params.metadata || null,
    });
  } catch (err) {
    console.error('Failed to write audit log:', err);
  }
}
