import { query } from "./db";

type RateBucket = { count: number; resetAt: number };
const memoryBuckets = new Map<string, RateBucket>();

function pruneExpiredBuckets(now: number) {
  if (memoryBuckets.size < 500) return;
  for (const [bucketKey, entry] of memoryBuckets) {
    if (entry.resetAt <= now) {
      memoryBuckets.delete(bucketKey);
    }
  }
}

/** Fast in-memory limiter (0 database queries). */
export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
) {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const bucket = `${key}:${Math.floor(now / windowMs)}`;

  pruneExpiredBuckets(now);

  const existing = memoryBuckets.get(bucket);
  if (!existing || existing.resetAt <= now) {
    memoryBuckets.set(bucket, { count: 1, resetAt: now + windowMs });
    return true;
  }

  existing.count += 1;
  return existing.count <= limit;
}

export async function audit(
  actor: string,
  action: string,
  entityType: string,
  entityId: string | null,
  details: Record<string, unknown> = {},
) {
  await query(
    "INSERT INTO audit_logs(actor,action,entity_type,entity_id,details) VALUES($1,$2,$3,$4,$5::jsonb)",
    [actor, action, entityType, entityId, JSON.stringify(details)],
  );
}

/** Optional transactional email. When configured, sends one idempotent order message. */
export async function sendOrderNotification(
  orderId: string,
  email: string,
  subject: string,
  message: string,
  kind = "order",
) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.ORDER_EMAIL_FROM;
  if (!apiKey || !from || !email) return false;
  const claimed = await query(
    `INSERT INTO notification_outbox(order_id,kind,recipient) VALUES($1,$2,$3)
     ON CONFLICT(order_id,kind,recipient) DO UPDATE SET attempts=notification_outbox.attempts+1
     WHERE notification_outbox.sent_at IS NULL RETURNING id`,
    [orderId, kind, email],
  );
  if (!claimed.rowCount) return true;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [email], subject, text: message }),
    });
    if (!response.ok)
      throw new Error(`Email provider returned ${response.status}`);
    await query("UPDATE notification_outbox SET sent_at=now() WHERE id=$1", [
      claimed.rows[0].id,
    ]);
    return true;
  } catch (error) {
    await query(
      "UPDATE notification_outbox SET attempts=attempts+1 WHERE id=$1",
      [claimed.rows[0].id],
    );
    await reportError(error, { orderId, kind });
    return false;
  }
}

/** Optional error reporting via a server-side webhook (Sentry-compatible relay or log sink). */
export async function reportError(
  error: unknown,
  context: Record<string, unknown> = {},
) {
  console.error("Application error", error, context);
  const endpoint = process.env.ERROR_REPORTING_WEBHOOK_URL;
  if (!endpoint) return;
  try {
    await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        context,
        timestamp: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(3000),
    });
  } catch (reportingError) {
    console.error("Error reporting failed", reportingError);
  }
}
