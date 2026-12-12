import * as webpush from "web-push";
import { query } from "./db";

export type AdminPushSubscription = {
  endpoint: string;
  expirationTime?: number | null;
  keys: { p256dh: string; auth: string };
};

export function getVapidPublicKey() {
  return process.env.VAPID_PUBLIC_KEY || "";
}

export async function sendAdminOrderPush(orderId: string, orderCode: string) {
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject) {
    console.error(
      "Admin push configuration missing VAPID environment variables.",
    );
    return;
  }

  const subscriptions = await query<{
    endpoint: string;
    subscription: AdminPushSubscription | string;
  }>(
    "SELECT endpoint,subscription FROM admin_push_subscriptions ORDER BY created_at DESC LIMIT 100",
  );
  if (!subscriptions.rowCount) {
    console.warn("Admin push has no registered device subscriptions.");
    return;
  }

  let delivered = 0;
  webpush.setVapidDetails(subject, publicKey, privateKey);
  await Promise.all(
    subscriptions.rows.map(async (row) => {
      const claim = await query<{ id: number }>(
        `INSERT INTO notification_outbox(order_id,kind,recipient,claimed_at)
         VALUES($1,'admin-push',$2,now())
         ON CONFLICT(order_id,kind,recipient) DO UPDATE
           SET claimed_at=now(),attempts=notification_outbox.attempts+1
           WHERE notification_outbox.sent_at IS NULL
             AND (notification_outbox.claimed_at IS NULL OR notification_outbox.claimed_at < now() - interval '5 minutes')
         RETURNING id`,
        [orderId, row.endpoint],
      );
      if (!claim.rowCount) return;

      const subscription =
        typeof row.subscription === "string"
          ? (JSON.parse(row.subscription) as AdminPushSubscription)
          : row.subscription;
      try {
        await webpush.sendNotification(
          subscription,
          JSON.stringify({
            title: "New paid order",
            body: `Order ${orderCode.slice(-8)} is confirmed. Open the dashboard for details.`,
            url: "/admin",
          }),
          { TTL: 86400, urgency: "high" },
        );
        await query(
          "UPDATE notification_outbox SET sent_at=now() WHERE id=$1",
          [claim.rows[0].id],
        );
        delivered += 1;
      } catch (error) {
        const statusCode =
          typeof error === "object" && error !== null && "statusCode" in error
            ? Number((error as { statusCode?: unknown }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          await query(
            "DELETE FROM admin_push_subscriptions WHERE endpoint=$1",
            [row.endpoint],
          );
          await query(
            "UPDATE notification_outbox SET sent_at=now() WHERE id=$1",
            [claim.rows[0].id],
          );
          return;
        }
        await query(
          "UPDATE notification_outbox SET attempts=attempts+1,claimed_at=NULL WHERE id=$1",
          [claim.rows[0].id],
        );
        console.error("Admin push delivery failed:", statusCode || error);
      }
    }),
  );
  console.info("Admin push delivery finished:", {
    order: orderCode.slice(-8),
    delivered,
    subscriptions: subscriptions.rowCount,
  });
}
