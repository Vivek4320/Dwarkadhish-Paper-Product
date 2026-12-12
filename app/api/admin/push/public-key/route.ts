import { NextResponse } from "next/server";
import { hasAdminSession } from "../../../../../lib/admin-auth";
import { getVapidPublicKey } from "../../../../../lib/admin-push";

export async function GET() {
  if (!(await hasAdminSession()))
    return NextResponse.json(
      { error: "Admin sign-in required." },
      { status: 401 },
    );
  const publicKey = getVapidPublicKey();
  if (!publicKey)
    return NextResponse.json(
      { error: "Push notifications are not configured." },
      { status: 503 },
    );
  return NextResponse.json(
    { publicKey },
    { headers: { "Cache-Control": "no-store" } },
  );
}
