import { NextResponse } from "next/server";
import { hasAdminSession } from "../../../../../lib/admin-auth";
import { query } from "../../../../../lib/db";
import { audit, sendOrderNotification } from "../../../../../lib/operations";

export async function POST(request: Request) {
  try {
    if (!(await hasAdminSession())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await request.json();
    const orderId = typeof body.orderId === "string" ? body.orderId.trim() : "";
    const trackingNumber =
      typeof body.trackingNumber === "string"
        ? body.trackingNumber.trim().toUpperCase()
        : "";
    if (!/^[0-9a-f-]{36}$/i.test(orderId)) {
      return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
    }
    if (
      trackingNumber.length > 40 ||
      (trackingNumber && !/^[A-Z0-9]+$/.test(trackingNumber))
    ) {
      return NextResponse.json(
        { error: "Enter a valid India Post consignment number." },
        { status: 400 },
      );
    }
    const before = await query<{ customer: { email?: string } }>(
      "SELECT customer FROM customer_orders WHERE id=$1",
      [orderId],
    );
    const result = await query(
      "UPDATE customer_orders SET tracking_number = $2::text, status=CASE WHEN $2::text IS NOT NULL AND status='processing' THEN 'shipped' ELSE status END, updated_at=now() WHERE id = $1 RETURNING id, tracking_number, status",
      [orderId, trackingNumber || null],
    );
    if (!result.rowCount) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    // Audit logging must not turn a successful database update into a failed save response.
    try {
      await audit("admin", "order.tracking_updated", "order", orderId, {
        trackingNumber: trackingNumber || null,
      });
    } catch (auditError) {
      console.error(
        "Tracking number saved, but audit logging failed:",
        auditError,
      );
    }
    const customer = before.rows[0]?.customer;
    if (trackingNumber && customer?.email)
      void sendOrderNotification(
        orderId,
        customer.email,
        "Your order has shipped",
        `Your order has shipped. Tracking number: ${trackingNumber}`,
        "shipment",
      ).catch(console.error);
    return NextResponse.json({
      success: true,
      trackingNumber: result.rows[0].tracking_number,
      status: result.rows[0].status,
    });
  } catch (error) {
    console.error("Admin tracking update failed:", error);
    return NextResponse.json(
      { error: "Could not save the tracking number." },
      { status: 500 },
    );
  }
}
