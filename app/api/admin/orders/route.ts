import { NextResponse } from "next/server";
import { hasAdminSession } from "../../../../lib/admin-auth";
import { query } from "../../../../lib/db";

export async function GET(request: Request) {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const url = new URL(request.url);
  const requestedLimit = Number(url.searchParams.get("limit") || 50);
  const requestedOffset = Number(url.searchParams.get("offset") || 0);
  const limit = Number.isFinite(requestedLimit)
    ? Math.min(50, Math.max(1, Math.floor(requestedLimit)))
    : 50;
  const offset = Number.isFinite(requestedOffset)
    ? Math.max(0, Math.floor(requestedOffset))
    : 0;
  const result = await query(
    "SELECT id,amount_paise,currency,customer,item,status,tracking_number,created_at FROM customer_orders ORDER BY created_at DESC LIMIT $1 OFFSET $2",
    [limit + 1, offset],
  );
  const hasMore = result.rows.length > limit;
  const orders = hasMore ? result.rows.slice(0, limit) : result.rows;
  return NextResponse.json(
    { orders, hasMore },
    {
      headers: { "Cache-Control": "no-store" },
    },
  );
}
