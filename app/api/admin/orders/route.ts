import { NextResponse } from "next/server";
import { hasAdminSession } from "../../../../lib/admin-auth";
import { query } from "../../../../lib/db";

export async function GET() {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await query(
    "SELECT id,amount_paise,currency,customer,item,status,tracking_number,created_at FROM customer_orders ORDER BY created_at DESC LIMIT 500",
  );
  return NextResponse.json(
    { orders: result.rows },
    {
      headers: { "Cache-Control": "no-store" },
    },
  );
}
