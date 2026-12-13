import { NextResponse } from "next/server";
import { hasAdminSession } from "../../../../lib/admin-auth";
import { query } from "../../../../lib/db";

export async function GET() {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await query(
    "WITH ranked_customers AS (" +
      " SELECT customer, created_at," +
      " COUNT(*) OVER (PARTITION BY COALESCE(NULLIF(LOWER(customer->>'email'), ''), NULLIF(customer->>'phone', ''), id::text))::int AS order_count," +
      " ROW_NUMBER() OVER (PARTITION BY COALESCE(NULLIF(LOWER(customer->>'email'), ''), NULLIF(customer->>'phone', ''), id::text) ORDER BY created_at DESC) AS row_number" +
      " FROM customer_orders" +
      "), latest AS (" +
      " SELECT customer, created_at, order_count FROM ranked_customers WHERE row_number=1" +
      ") SELECT customer, created_at, order_count FROM latest ORDER BY created_at DESC LIMIT 1000",
  );
  return NextResponse.json(
    { customers: result.rows },
    {
      headers: { "Cache-Control": "no-store" },
    },
  );
}
