import { NextResponse } from "next/server";
import * as webpush from "web-push";
import { hasAdminSession } from "../../../../../lib/admin-auth";
import type { AdminPushSubscription } from "../../../../../lib/admin-push";
import { query } from "../../../../../lib/db";

/** Sends a test push to every registered device and reports what happened. */
export async function POST() {
  if (!(await hasAdminSession()))
    return NextResponse.json(
      { error: "Admin sign-in required." },
      { status: 401 },
    );

  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject)
    return NextResponse.json(
      {
        error:
          "VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY or VAPID_SUBJECT is missing.",
      },
      { status: 503 },
    );

  try {
    webpush.setVapidDetails(subject, publicKey, privateKey);
    const { rows } = await query<{ subscription: AdminPushSubscription }>(
      "SELECT subscription FROM admin_push_subscriptions ORDER BY created_at DESC LIMIT 100",
    );
    const results = await Promise.allSettled(
      rows.map((row) =>
        webpush.sendNotification(
          row.subscription,
          JSON.stringify({
            title: "Test notification",
            body: "Order alerts are working on this device.",
            url: "/admin",
          }),
          { TTL: 60, urgency: "high" },
        ),
      ),
    );
    const errors = results.flatMap((result) =>
      result.status === "rejected"
        ? [String(result.reason?.statusCode || result.reason?.message)]
        : [],
    );
    return NextResponse.json({
      message: `Sent to ${results.length - errors.length} of ${rows.length} devices.${errors.length ? ` Errors: ${errors.join(", ")}` : ""}`,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Test failed." },
      { status: 500 },
    );
  }
}
