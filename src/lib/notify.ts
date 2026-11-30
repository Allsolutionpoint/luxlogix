import { db } from '@/src/db/index.ts';
import { notifications } from '@/src/db/schema.ts';

export async function dispatchNotification(params: {
  userUid?: string | null;
  email?: string;
  phone?: string;
  title: string;
  message: string;
  trackingId?: string;
}) {
  if (params.userUid) {
    try {
      await db.insert(notifications).values({
        userUid: params.userUid,
        title: params.title,
        message: params.message,
        trackingId: params.trackingId || null,
      });
    } catch (err) {
      console.error('Failed to persist notification:', err);
    }
  }

  // Optional SMS webhook integration
  const smsWebhook = process.env.SMS_WEBHOOK_URL;
  if (smsWebhook && params.phone) {
    try {
      await fetch(smsWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: params.phone,
          text: `${params.title}: ${params.message}`,
          trackingId: params.trackingId,
        }),
      });
    } catch (err) {
      console.error('SMS webhook dispatch skipped/failed:', err);
    }
  }

  // Optional Email webhook integration
  const emailWebhook = process.env.EMAIL_WEBHOOK_URL;
  if (emailWebhook && params.email) {
    try {
      await fetch(emailWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: params.email,
          subject: params.title,
          body: params.message,
          trackingId: params.trackingId,
        }),
      });
    } catch (err) {
      console.error('Email webhook dispatch skipped/failed:', err);
    }
  }
}
