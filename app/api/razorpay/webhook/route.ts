import { createHmac, timingSafeEqual } from "node:crypto";
import { after, NextResponse } from "next/server";
import { transaction } from "../../../../lib/db";
import { sendAdminOrderPush } from "../../../../lib/admin-push";
import { sendAdminTelegramOrderAlert } from "../../../../lib/admin-telegram";
import { reportError, sendOrderNotification } from "../../../../lib/operations";

export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret)
    return NextResponse.json(
      { error: "Webhook is not configured." },
      { status: 503 },
    );
  const signature = request.headers.get("x-razorpay-signature") || "";
  const eventId = request.headers.get("x-razorpay-event-id") || "";
  const raw = await request.text();
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  const expectedBytes = Buffer.from(expected);
  const suppliedBytes = Buffer.from(signature);
  if (
    !eventId ||
    suppliedBytes.length !== expectedBytes.length ||
    !timingSafeEqual(suppliedBytes, expectedBytes)
  ) {
    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 401 },
    );
  }
  try {
    const event = JSON.parse(raw) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            amount?: number;
            currency?: string;
          };
        };
        refund?: {
          entity?: {
            id?: string;
            payment_id?: string;
            amount?: number;
            notes?: { refund_request_id?: string };
          };
        };
      };
    };
    const result = await transaction(async (client) => {
      const claimed = await client.query(
        "INSERT INTO payment_webhook_events(event_id,event_type) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING event_id",
        [eventId, event.event || "unknown"],
      );
      if (!claimed.rowCount)
        return {
          duplicate: true,
          orderId: null as string | null,
          email: null as string | null,
          orderCode: null as string | null,
          notice: null as string | null,
          amount: 0,
        };
      const payment = event.payload?.payment?.entity;
      if (
        (event.event === "payment.captured" || event.event === "order.paid") &&
        payment?.order_id &&
        payment.id
      ) {
        const found = await client.query(
          "SELECT id,owner,amount_paise,currency,status,customer,item FROM customer_orders WHERE razorpay_order_id=$1 FOR UPDATE",
          [payment.order_id],
        );
        const row = found.rows[0];
        if (
          row &&
          Number(row.amount_paise) === payment.amount &&
          row.currency === payment.currency &&
          row.status === "pending"
        ) {
          await client.query(
            "UPDATE customer_orders SET razorpay_payment_id=$2,status='paid',updated_at=now() WHERE id=$1",
            [row.id, payment.id],
          );
          const item =
            typeof row.item === "string" ? JSON.parse(row.item) : row.item;
          const attempt = await client.query(
            "SELECT coupon_code,coupon_reserved,reservation_sku,reservation_quantity FROM payment_attempts WHERE razorpay_order_id=$1 FOR UPDATE",
            [payment.order_id],
          );
          if (item.pages && item.quantity) {
            const sku = String(item.pages);
            const tracked = await client.query(
              "SELECT sku FROM inventory WHERE sku=$1",
              [sku],
            );
            if (tracked.rowCount) {
              const ownsReservation =
                attempt.rows[0]?.reservation_sku === sku &&
                Number(attempt.rows[0]?.reservation_quantity || 0) >=
                  item.quantity;
              let consumed = ownsReservation
                ? await client.query(
                    "UPDATE inventory SET stock=stock-$2,reserved=reserved-$2,updated_at=now() WHERE sku=$1 AND stock >= $2 AND reserved >= $2 RETURNING sku",
                    [sku, item.quantity],
                  )
                : { rowCount: 0 };
              if (!consumed.rowCount)
                consumed = await client.query(
                  "UPDATE inventory SET stock=stock-$2,updated_at=now() WHERE sku=$1 AND stock-reserved >= $2 RETURNING sku",
                  [sku, item.quantity],
                );
              if (!consumed.rowCount)
                await client.query(
                  "INSERT INTO audit_logs(actor,action,entity_type,entity_id,details) VALUES('system','inventory.shortage','order',$1,$2::jsonb)",
                  [row.id, JSON.stringify({ sku, quantity: item.quantity })],
                );
            }
          }
          if (attempt.rows[0]?.coupon_code)
            await client.query(
              "UPDATE coupons SET uses=uses+1,reserved_uses=GREATEST(0,reserved_uses-CASE WHEN $2 THEN 1 ELSE 0 END) WHERE code=$1",
              [attempt.rows[0].coupon_code, attempt.rows[0].coupon_reserved],
            );
          await client.query(
            "UPDATE payment_attempts SET status='paid',reservation_quantity=0,coupon_reserved=false WHERE razorpay_order_id=$1",
            [payment.order_id],
          );
          const customer =
            typeof row.customer === "string"
              ? JSON.parse(row.customer)
              : row.customer;
          return {
            duplicate: false,
            orderId: row.id as string,
            email: customer.email || null,
            orderCode: payment.order_id,
            notice: "confirmed",
            amount: 0,
          };
        }
      }
      if (event.event === "refund.processed") {
        const refund = event.payload?.refund?.entity;
        if (
          refund?.payment_id &&
          refund.id &&
          refund.amount &&
          refund.notes?.refund_request_id
        ) {
          const processed = await client.query(
            "UPDATE refunds SET razorpay_refund_id=$2,status='processed' WHERE id=$1 AND status='processing' RETURNING order_id,amount_paise",
            [refund.notes.refund_request_id, refund.id],
          );
          if (processed.rowCount) {
            await client.query(
              "UPDATE customer_orders SET refund_id=$2,refunded_amount_paise=refunded_amount_paise+$3,status=CASE WHEN refunded_amount_paise+$3>=amount_paise THEN 'refunded' ELSE 'partially_refunded' END,updated_at=now() WHERE id=$1",
              [
                processed.rows[0].order_id,
                refund.id,
                processed.rows[0].amount_paise,
              ],
            );
            const order = await client.query(
              "SELECT customer FROM customer_orders WHERE id=$1",
              [processed.rows[0].order_id],
            );
            const customer =
              typeof order.rows[0]?.customer === "string"
                ? JSON.parse(order.rows[0].customer)
                : order.rows[0]?.customer;
            return {
              duplicate: false,
              orderId: processed.rows[0].order_id as string,
              email: customer?.email || null,
              orderCode: refund.id,
              notice: "refund_processed",
              amount: Number(processed.rows[0].amount_paise),
            };
          }
        }
      }
      return {
        duplicate: false,
        orderId: null,
        email: null,
        orderCode: null,
        notice: null,
        amount: 0,
      };
    });
    if (result.notice === "confirmed" && result.orderId && result.orderCode) {
      after(async () => {
        await Promise.all([
          sendAdminOrderPush(result.orderId!, result.orderCode!).catch(
            (error) => console.error("Admin order push task failed:", error),
          ),
          sendAdminTelegramOrderAlert(result.orderCode!).catch((error) =>
            console.error("Telegram order alert task failed:", error),
          ),
        ]);
      });
    }
    if (result.email && result.orderId) {
      const isRefund = result.notice === "refund_processed";
      after(async () => {
        await sendOrderNotification(
          result.orderId!,
          result.email!,
          isRefund
            ? "Dwarkadhish refund update"
            : "Your Dwarkadhish order is confirmed",
          isRefund
            ? `A refund of INR ${(result.amount / 100).toFixed(2)} was processed.`
            : `Your order ${result.orderCode} is confirmed.`,
          isRefund ? `refund-processed:${result.orderCode}` : "order",
        );
      });
    }
    return NextResponse.json({ received: true, duplicate: result.duplicate });
  } catch (error) {
    await reportError(error, { route: "/api/razorpay/webhook" });
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 },
    );
  }
}
