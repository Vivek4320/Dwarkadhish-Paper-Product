import { after, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query, transaction } from "../../../../lib/db";
import { sendAdminOrderPush } from "../../../../lib/admin-push";
import { sendAdminTelegramOrderAlert } from "../../../../lib/admin-telegram";
import { createHmac, timingSafeEqual } from "node:crypto";
import {
  rateLimit,
  reportError,
  sendOrderNotification,
} from "../../../../lib/operations";

export async function POST(request: Request) {
  const requestStartedAt = performance.now();
  const timings: Record<string, number> = {};
  let stageStartedAt = requestStartedAt;
  const markStage = (name: string) => {
    const now = performance.now();
    timings[name] = Math.round(now - stageStartedAt);
    stageStartedAt = now;
  };

  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay keys are not configured." },
        { status: 500 },
      );
    }

    if (!keyId.startsWith("rzp_test_")) {
      return NextResponse.json(
        {
          error:
            "This integration is configured for Razorpay Test Mode keys only.",
        },
        { status: 400 },
      );
    }

    // Use the same Clerk auth context as the app's Next.js proxy middleware.
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) {
      return NextResponse.json(
        { error: "Please sign in. Your session could not be verified." },
        { status: 401 },
      );
    }
    if (!(await rateLimit(`verify:${userId}`, 20, 3600)))
      return NextResponse.json(
        { error: "Too many verification attempts." },
        { status: 429 },
      );

    markStage("auth_and_rate_limit_ms");
    const body = await request.json();
    const orderId = body.razorpay_order_id;
    const paymentId = body.razorpay_payment_id;
    const signature = body.razorpay_signature;

    if (
      typeof orderId !== "string" ||
      !/^order_[A-Za-z0-9]+$/.test(orderId) ||
      typeof paymentId !== "string" ||
      !/^pay_[A-Za-z0-9]+$/.test(paymentId) ||
      typeof signature !== "string" ||
      !/^[a-fA-F0-9]{64}$/.test(signature)
    ) {
      return NextResponse.json(
        { error: "Invalid payment verification details." },
        { status: 400 },
      );
    }

    // Confirm the signed gateway order belongs to this user before any capture call.
    const localOrder = await query<{
      id: string;
      amount_paise: number;
      status: string;
    }>(
      "SELECT id,amount_paise,status FROM customer_orders WHERE razorpay_order_id=$1 AND owner=$2",
      [orderId, `user:${userId}`],
    );
    if (!localOrder.rows[0] || localOrder.rows[0].status !== "pending")
      return NextResponse.json(
        { error: "Pending order not found." },
        { status: 404 },
      );

    markStage("local_order_lookup_ms");
    const expected = createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");
    const expectedBuffer = Buffer.from(expected, "hex");
    const receivedBuffer = Buffer.from(signature, "hex");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return NextResponse.json(
        { error: "Payment signature is invalid." },
        { status: 400 },
      );
    }

    const razorpayAuth = Buffer.from(`${keyId}:${keySecret}`).toString(
      "base64",
    );
    const headers = { Authorization: `Basic ${razorpayAuth}` };
    const [orderResponse, paymentResponse] = await Promise.all([
      fetch(`https://api.razorpay.com/v1/orders/${orderId}`, {
        headers,
        cache: "no-store",
      }),
      fetch(`https://api.razorpay.com/v1/payments/${paymentId}`, {
        headers,
        cache: "no-store",
      }),
    ]);

    if (!orderResponse.ok || !paymentResponse.ok) {
      return NextResponse.json(
        { error: "Unable to confirm payment with Razorpay." },
        { status: 502 },
      );
    }

    const [order, payment] = await Promise.all([
      orderResponse.json(),
      paymentResponse.json(),
    ]);

    markStage("razorpay_order_and_payment_fetch_ms");
    if (
      payment.order_id !== order.id ||
      payment.amount !== order.amount ||
      payment.currency !== order.currency ||
      order.amount !== localOrder.rows[0].amount_paise
    ) {
      return NextResponse.json(
        { error: "Payment details do not match the order." },
        { status: 400 },
      );
    }

    let confirmedPayment = payment;

    // Capture an authorised payment server-side when the account uses manual capture.
    if (confirmedPayment.status === "authorized") {
      const captureResponse = await fetch(
        `https://api.razorpay.com/v1/payments/${paymentId}/capture`,
        {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({
            amount: confirmedPayment.amount,
            currency: confirmedPayment.currency,
          }),
          cache: "no-store",
        },
      );

      if (!captureResponse.ok) {
        console.error("Razorpay capture failed:", await captureResponse.text());
        return NextResponse.json(
          { error: "Payment is authorised but could not be captured." },
          { status: 409 },
        );
      }
      confirmedPayment = await captureResponse.json();
    }

    markStage("capture_if_required_ms");
    if (confirmedPayment.status !== "captured") {
      return NextResponse.json(
        { error: "Payment has not been captured by Razorpay." },
        { status: 409 },
      );
    }

    const state = await transaction(async (client) => {
      const found = await client.query(
        "SELECT id,status,razorpay_payment_id,amount_paise,customer,item FROM customer_orders WHERE razorpay_order_id=$1 AND owner=$2 FOR UPDATE",
        [order.id, `user:${userId}`],
      );
      const row = found.rows[0];
      if (!row || Number(row.amount_paise) !== confirmedPayment.amount)
        return { error: "Payment does not match a pending order." };
      if (
        row.status === "paid" &&
        row.razorpay_payment_id === confirmedPayment.id
      )
        return { id: row.id, customer: row.customer, newlyPaid: false };
      if (row.status !== "pending")
        return {
          error: "Order is already finalized with a different payment.",
        };
      await client.query(
        "UPDATE customer_orders SET razorpay_payment_id=$2,status='paid',updated_at=now() WHERE id=$1",
        [row.id, confirmedPayment.id],
      );
      const item =
        typeof row.item === "string" ? JSON.parse(row.item) : row.item;
      const attempt = await client.query(
        "SELECT coupon_code,coupon_reserved,reservation_sku,reservation_quantity FROM payment_attempts WHERE razorpay_order_id=$1 FOR UPDATE",
        [order.id],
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
            Number(attempt.rows[0]?.reservation_quantity || 0) >= item.quantity;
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
        [order.id],
      );
      return { id: row.id, customer: row.customer, newlyPaid: true };
    });
    markStage("order_confirmation_transaction_ms");
    if ("error" in state)
      return NextResponse.json({ error: state.error }, { status: 409 });
    if (state.newlyPaid) {
      after(async () => {
        await Promise.all([
          sendAdminOrderPush(state.id, order.id).catch((error) =>
            console.error("Admin order push task failed:", error),
          ),
          sendAdminTelegramOrderAlert(order.id).catch((error) =>
            console.error("Telegram order alert task failed:", error),
          ),
        ]);
      });
      const customer =
        typeof state.customer === "string"
          ? JSON.parse(state.customer)
          : state.customer;
      if (customer?.email) {
        after(async () => {
          await sendOrderNotification(
            state.id,
            customer.email,
            "Your Dwarkadhish order is confirmed",
            `Your order ${order.id} is confirmed. We will email you when its status changes.`,
          );
        });
      }
    }

    console.info("[checkout:verify-payment] timing", {
      ...timings,
      total_ms: Math.round(performance.now() - requestStartedAt),
      result: "verified",
    });
    return NextResponse.json({
      verified: true,
      paymentId: confirmedPayment.id,
      orderId: order.id,
      amount: confirmedPayment.amount,
      currency: confirmedPayment.currency,
      savedOrderId: state.id,
    });
  } catch (error) {
    console.error("[checkout:verify-payment] failed", {
      total_ms: Math.round(performance.now() - requestStartedAt),
      ...timings,
    });
    await reportError(error, { route: "/api/razorpay/verify-payment" });
    return NextResponse.json(
      { error: "Could not verify Razorpay payment." },
      { status: 500 },
    );
  }
}
