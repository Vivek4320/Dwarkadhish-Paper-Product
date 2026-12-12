import { NextResponse } from "next/server";
import { hasAdminSession } from "../../../../../lib/admin-auth";
import { query } from "../../../../../lib/db";
import type { AdminPushSubscription } from "../../../../../lib/admin-push";

function isSubscription(value: unknown): value is AdminPushSubscription {
  if (!value || typeof value !== "object") return false;
  const subscription = value as Partial<AdminPushSubscription>;
  try {
    const endpoint = new URL(String(subscription.endpoint));
    return (
      endpoint.protocol === "https:" &&
      typeof subscription.keys?.p256dh === "string" &&
      subscription.keys.p256dh.length >= 20 &&
      typeof subscription.keys?.auth === "string" &&
      subscription.keys.auth.length >= 16
    );
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!(await hasAdminSession()))
    return NextResponse.json(
      { error: "Admin sign-in required." },
      { status: 401 },
    );
  const body = await request.json().catch(() => null);
  const subscription = body?.subscription;
  if (!isSubscription(subscription))
    return NextResponse.json(
      { error: "Invalid push subscription." },
      { status: 400 },
    );

  await query(
    `INSERT INTO admin_push_subscriptions(endpoint,subscription,user_agent)
     VALUES($1,$2::jsonb,$3)
     ON CONFLICT(endpoint) DO UPDATE SET subscription=EXCLUDED.subscription,
       user_agent=EXCLUDED.user_agent,updated_at=now()`,
    [
      subscription.endpoint,
      JSON.stringify(subscription),
      request.headers.get("user-agent")?.slice(0, 500) || null,
    ],
  );
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  if (!(await hasAdminSession()))
    return NextResponse.json(
      { error: "Admin sign-in required." },
      { status: 401 },
    );
  const body = await request.json().catch(() => null);
  const endpoint = typeof body?.endpoint === "string" ? body.endpoint : "";
  if (!endpoint || endpoint.length > 2000)
    return NextResponse.json(
      { error: "Invalid subscription endpoint." },
      { status: 400 },
    );
  await query("DELETE FROM admin_push_subscriptions WHERE endpoint=$1", [
    endpoint,
  ]);
  return NextResponse.json({ success: true });
}
