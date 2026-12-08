import { NextResponse } from "next/server";
import { hasAdminSession } from "../../../../lib/admin-auth";
import { query } from "../../../../lib/db";

export async function GET() {
  if (!(await hasAdminSession()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const result = await query(
    "SELECT id,actor,action,entity_type,entity_id,details,created_at FROM audit_logs ORDER BY created_at DESC LIMIT 50",
  );
  return NextResponse.json(
    { logs: result.rows },
    { headers: { "Cache-Control": "no-store" } },
  );
}
