import { query } from "./db";

/** PostgreSQL-backed limiter works across serverless instances. */
export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
) {
  const bucket = `${key}:${Math.floor(Date.now() / (windowSeconds * 1000))}`;
  await query("DELETE FROM api_rate_limits WHERE reset_at < now()");
  const result = await query<{ count: number }>(
    `INSERT INTO api_rate_limits(bucket,count,reset_at)
     VALUES ($1,1,now()+($2::text || ' seconds')::interval)
     ON CONFLICT(bucket) DO UPDATE SET count=api_rate_limits.count+1
     RETURNING count`,
    [bucket, windowSeconds],
  );
  return result.rows[0].count <= limit;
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
