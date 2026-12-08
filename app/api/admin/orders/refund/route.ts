import { NextResponse } from "next/server";
import { hasAdminSession } from "../../../../../lib/admin-auth";
import { query, transaction } from "../../../../../lib/db";
import {
  audit,
  reportError,
  sendOrderNotification,
} from "../../../../../lib/operations";

export async function POST(request: Request) {
  let idempotencyKey = "";
  try {
    if (!(await hasAdminSession()))
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const {
      orderId,
      amountPaise,
      idempotencyKey: suppliedKey,
    } = await request.json();
    if (
      typeof orderId !== "string" ||
      !/^[0-9a-f-]{36}$/i.test(orderId) ||
      (amountPaise !== undefined &&
        (!Number.isSafeInteger(amountPaise) || amountPaise < 1)) ||
      typeof suppliedKey !== "string" ||
      !/^[A-Za-z0-9_-]{10,36}$/.test(suppliedKey)
    )
      return NextResponse.json(
        { error: "Invalid refund request." },
        { status: 400 },
      );
    idempotencyKey = suppliedKey;
    const order = await transaction(async (client) => {
      const result = await client.query(
        "SELECT id,razorpay_payment_id,amount_paise,refunded_amount_paise,customer FROM customer_orders WHERE id=$1 FOR UPDATE",
        [orderId],
      );
      const row = result.rows[0];
      if (!row?.razorpay_payment_id)
        throw new Error("A captured payment is required before refunding.");
      const existing = await client.query(
        "SELECT order_id,amount_paise,status,razorpay_refund_id FROM refunds WHERE id=$1 FOR UPDATE",
        [idempotencyKey],
      );
      if (existing.rowCount) {
        const refund = existing.rows[0];
        if (
          refund.order_id !== orderId ||
          (amountPaise !== undefined &&
            Number(refund.amount_paise) !== amountPaise)
        )
          throw new Error(
            "This refund key is already linked to a different request.",
          );
        if (refund.status === "processed")
          return {
            paymentId: row.razorpay_payment_id as string,
            amount: Number(refund.amount_paise),
            customer: row.customer,
            alreadyProcessed: true,
            refundId: refund.razorpay_refund_id as string | null,
          };
        await client.query(
          "UPDATE refunds SET status='processing' WHERE id=$1",
          [idempotencyKey],
        );
        return {
          paymentId: row.razorpay_payment_id as string,
          amount: Number(refund.amount_paise),
          customer: row.customer,
          alreadyProcessed: false,
          refundId: null as string | null,
        };
      }
      const inflight = await client.query(
        "SELECT COALESCE(SUM(amount_paise),0)::bigint AS amount FROM refunds WHERE order_id=$1 AND status='processing'",
        [orderId],
      );
      const alreadyReserved = Number(inflight.rows[0].amount || 0);
      const amount =
        amountPaise ??
        Number(row.amount_paise) -
          Number(row.refunded_amount_paise) -
          alreadyReserved;
      if (
        amount < 1 ||
        Number(row.refunded_amount_paise) + alreadyReserved + amount >
          Number(row.amount_paise)
      )
        throw new Error("Refund amount exceeds the remaining paid amount.");
      await client.query(
        "INSERT INTO refunds(id,order_id,amount_paise,status) VALUES($1,$2,$3,'processing')",
        [idempotencyKey, orderId, amount],
      );
      return {
        paymentId: row.razorpay_payment_id as string,
        amount,
        customer: row.customer,
        alreadyProcessed: false,
        refundId: null as string | null,
      };
    });
    if (order.alreadyProcessed)
      return NextResponse.json({
        success: true,
        refundId: order.refundId,
        amountPaise: order.amount,
      });
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) throw new Error("Razorpay is not configured.");
    const response = await fetch(
      `https://api.razorpay.com/v1/payments/${order.paymentId}/refund`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
          "Content-Type": "application/json",
          "X-Refund-Idempotency": idempotencyKey,
        },
        body: JSON.stringify({
          amount: order.amount,
          receipt: idempotencyKey,
          notes: { refund_request_id: idempotencyKey },
        }),
        cache: "no-store",
      },
    );
    const result = await response.json();
    if (!response.ok) {
      if (response.status !== 409)
        await query(
          "UPDATE refunds SET status='failed' WHERE id=$1 AND status='processing'",
          [idempotencyKey],
        );
      return NextResponse.json(
        {
          error:
            response.status === 409
              ? "This refund is still processing. Retry using the same request."
              : "Razorpay could not process the refund.",
        },
        { status: 502 },
      );
    }
    if (result.status === "failed") {
      await query(
        "UPDATE refunds SET status='failed',razorpay_refund_id=$2 WHERE id=$1",
        [idempotencyKey, result.id],
      );
      return NextResponse.json(
        { error: "Razorpay marked the refund as failed." },
        { status: 502 },
      );
    }
    if (result.status === "processed")
      await transaction(async (client) => {
        const claimed = await client.query(
          "UPDATE refunds SET razorpay_refund_id=$2,status='processed' WHERE id=$1 AND status='processing' RETURNING order_id",
          [idempotencyKey, result.id],
        );
        if (claimed.rowCount)
          await client.query(
            "UPDATE customer_orders SET refunded_amount_paise=refunded_amount_paise+$2,refund_id=$3,status=CASE WHEN refunded_amount_paise+$2>=amount_paise THEN 'refunded' ELSE 'partially_refunded' END,updated_at=now() WHERE id=$1",
            [orderId, order.amount, result.id],
          );
      });
    else
      await query(
        "UPDATE refunds SET razorpay_refund_id=$2 WHERE id=$1 AND status='processing'",
        [idempotencyKey, result.id],
      );
    await audit(
      "admin",
      result.status === "processed"
        ? "order.refunded"
        : "order.refund_requested",
      "order",
      orderId,
      { refundId: result.id, amountPaise: order.amount },
    );
    const customer =
      typeof order.customer === "string"
        ? JSON.parse(order.customer)
        : order.customer;
    if (customer?.email)
      void sendOrderNotification(
        orderId,
        customer.email,
        result.status === "processed" ? "Refund processed" : "Refund requested",
        `A refund of INR ${(order.amount / 100).toFixed(2)} has been ${result.status === "processed" ? "processed" : "requested"} for your order.`,
        `${result.status === "processed" ? "refund-processed" : "refund-requested"}:${result.id}`,
      ).catch(console.error);
    return NextResponse.json({
      success: true,
      pending: result.status !== "processed",
      refundId: result.id,
      amountPaise: order.amount,
    });
  } catch (error) {
    await reportError(error, { route: "/api/admin/orders/refund" });
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Refund failed." },
      { status: 400 },
    );
  }
}
