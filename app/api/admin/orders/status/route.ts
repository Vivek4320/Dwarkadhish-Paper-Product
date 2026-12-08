import { NextResponse } from "next/server";
import { hasAdminSession } from "../../../../../lib/admin-auth";
import { transaction } from "../../../../../lib/db";
import { audit, sendOrderNotification } from "../../../../../lib/operations";
import {
  canTransitionOrder,
  ORDER_STATUSES,
} from "../../../../../lib/order-rules";

export async function PATCH(request: Request) {
  try {
    if (!(await hasAdminSession()))
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { orderId, status } = await request.json();
    if (
      typeof orderId !== "string" ||
      !/^[0-9a-f-]{36}$/i.test(orderId) ||
      !ORDER_STATUSES.includes(status)
    )
      return NextResponse.json(
        { error: "Invalid order status update." },
        { status: 400 },
      );
    const update = await transaction(async (client) => {
      const old = await client.query(
        "SELECT status,customer FROM customer_orders WHERE id=$1 FOR UPDATE",
        [orderId],
      );
      if (!old.rowCount) return { error: "Order not found.", code: 404 };
      if (!canTransitionOrder(old.rows[0].status, status))
        return {
          error: `Cannot change order from ${old.rows[0].status} to ${status}.`,
          code: 409,
        };
      await client.query(
        "UPDATE customer_orders SET status=$2,updated_at=now() WHERE id=$1",
        [orderId, status],
      );
      return {
        from: old.rows[0].status as string,
        customer: old.rows[0].customer as { email?: string },
      };
    });
    if ("error" in update)
      return NextResponse.json(
        { error: update.error },
        { status: update.code },
      );
    await audit("admin", "order.status_changed", "order", orderId, {
      from: update.from,
      to: status,
    });
    if (update.customer?.email)
      void sendOrderNotification(
        orderId,
        update.customer.email,
        `Order ${status}`,
        `Your order status is now ${status}.`,
        `status:${status}`,
      ).catch(console.error);
    return NextResponse.json({ success: true, status });
  } catch (error) {
    console.error("Order status update failed:", error);
    return NextResponse.json(
      { error: "Could not update order status." },
      { status: 500 },
    );
  }
}
