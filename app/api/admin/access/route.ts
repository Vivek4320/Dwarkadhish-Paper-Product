import { NextResponse } from "next/server";
import { getAdminAccess } from "../../../../lib/admin-access";

export async function GET() {
  const access = await getAdminAccess();
  return NextResponse.json(
    { isAdmin: access.isAdmin },
    { headers: { "Cache-Control": "no-store" } },
  );
}
