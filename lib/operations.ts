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

/** Send one branded, idempotent transactional order email through Resend. */
function escapeEmailHtml(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendOrderNotification(
  orderId: string,
  email: string,
  subject: string,
  message: string,
  kind = "order",
) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.ORDER_EMAIL_FROM;
  if (!apiKey || !from || !email) {
    console.warn(
      "Order email skipped: RESEND_API_KEY, ORDER_EMAIL_FROM, or customer email is missing.",
    );
    return false;
  }

  const claimed = await query(
    `INSERT INTO notification_outbox(order_id,kind,recipient) VALUES($1,$2,$3)
     ON CONFLICT(order_id,kind,recipient) DO UPDATE SET attempts=notification_outbox.attempts+1
     WHERE notification_outbox.sent_at IS NULL RETURNING id`,
    [orderId, kind, email],
  );
  if (!claimed.rowCount) return true;

  try {
    const orderResult = await query<{
      razorpay_order_id: string;
      amount_paise: number;
      currency: string;
      customer: unknown;
      item: unknown;
    }>(
      "SELECT razorpay_order_id,amount_paise,currency,customer,item FROM customer_orders WHERE id=$1",
      [orderId],
    );
    const order = orderResult.rows[0];
    const customer = order?.customer
      ? ((typeof order.customer === "string"
          ? JSON.parse(order.customer)
          : order.customer) as Record<string, unknown>)
      : {};
    const item = order?.item
      ? ((typeof order.item === "string"
          ? JSON.parse(order.item)
          : order.item) as Record<string, unknown>)
      : {};

    const customerName = escapeEmailHtml(customer.fullName || "Customer");
    const publicOrderId = escapeEmailHtml(order?.razorpay_order_id || orderId);
    const productName = escapeEmailHtml(
      item.productName ||
        item.product_name ||
        item.name ||
        item.title ||
        "Custom notebook",
    );
    const pages = escapeEmailHtml(item.pages || "—");
    const quantity = escapeEmailHtml(item.quantity || "—");
    const amount = Number(order?.amount_paise || 0) / 100;
    const currency = order?.currency || "INR";
    const formattedAmount = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
    const safeMessage = escapeEmailHtml(message);
    const isRefund = kind.startsWith("refund-") || /refund/i.test(subject);
    const heading = isRefund ? "Refund update" : "Your order is confirmed!";
    const intro = isRefund
      ? safeMessage
      : "Thank you for choosing Dwarkadhish Paper Products. We have received your payment and confirmed your order.";
    const itemRows = isRefund
      ? ""
      : `
      <tr><td style="padding:12px 0;color:#64748b;border-bottom:1px solid #e2e8f0">Product</td><td style="padding:12px 0;text-align:right;color:#0f172a;font-weight:600;border-bottom:1px solid #e2e8f0">${productName}</td></tr>
      <tr><td style="padding:12px 0;color:#64748b;border-bottom:1px solid #e2e8f0">Pages / Size</td><td style="padding:12px 0;text-align:right;color:#0f172a;border-bottom:1px solid #e2e8f0">${pages}</td></tr>
      <tr><td style="padding:12px 0;color:#64748b">Quantity</td><td style="padding:12px 0;text-align:right;color:#0f172a">${quantity}</td></tr>`;
    const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px 12px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden">
    <div style="padding:26px 28px;background:#991b1b;color:#ffffff">
      <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;opacity:.9">Dwarkadhish Paper Products</div>
      <h1 style="font-size:25px;line-height:1.3;margin:12px 0 0">${heading}</h1>
    </div>
    <div style="padding:28px">
      <p style="font-size:16px;margin:0 0 12px">Hello ${customerName},</p>
      <p style="font-size:14px;line-height:1.7;color:#475569;margin:0 0 22px">${intro}</p>
      <div style="padding:16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:22px">
        <div style="font-size:12px;color:#64748b;margin-bottom:6px">ORDER REFERENCE</div>
        <div style="font-size:16px;font-weight:700;word-break:break-all">${publicOrderId}</div>
      </div>
      <table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px">
        ${itemRows}
        <tr><td style="padding:16px 0 4px;font-size:15px;font-weight:700">Total paid</td><td style="padding:16px 0 4px;text-align:right;font-size:18px;font-weight:700;color:#991b1b">${escapeEmailHtml(formattedAmount)}</td></tr>
      </table>
      <p style="font-size:13px;line-height:1.7;color:#64748b;margin:24px 0 0">${isRefund ? "" : "We will keep you updated when your order moves to the next stage."}</p>
    </div>
    <div style="padding:18px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;line-height:1.6;color:#64748b">
      Thank you for shopping with us.<br><strong style="color:#334155">Dwarkadhish Paper Products</strong>
    </div>
  </div>
</body>
</html>`;
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject,
        text: `${message}\n\nOrder reference: ${order?.razorpay_order_id || orderId}\nTotal: ${formattedAmount}\n\nDwarkadhish Paper Products`,
        html,
      }),
    });
    if (!response.ok) {
      const providerError = await response.text();
      throw new Error(
        `Resend email failed (${response.status}): ${providerError.slice(0, 500)}`,
      );
    }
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
