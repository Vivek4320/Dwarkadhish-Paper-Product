import { NextResponse } from "next/server";
import { query } from "../../../lib/db";

export async function GET() {
  try {
    await query("SELECT 1");
    const checks = {
      database: "ok",
      razorpay:
        process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
          ? "configured"
          : "missing",
      webhook: process.env.RAZORPAY_WEBHOOK_SECRET ? "configured" : "missing",
      telegram:
        process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID
          ? "configured"
          : "missing",
      adminPush:
        process.env.VAPID_PUBLIC_KEY &&
        process.env.VAPID_PRIVATE_KEY &&
        process.env.VAPID_SUBJECT
          ? "configured"
          : "missing",
      telegram:
        process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID
          ? "configured"
          : "missing",
      adminPush:
        process.env.VAPID_PUBLIC_KEY &&
        process.env.VAPID_PRIVATE_KEY &&
        process.env.VAPID_SUBJECT
          ? "configured"
          : "missing",
      email:
        process.env.RESEND_API_KEY && process.env.ORDER_EMAIL_FROM
          ? "configured"
          : "missing",
      objectStorage:
        process.env.OBJECT_STORAGE_ENDPOINT &&
        process.env.OBJECT_STORAGE_BUCKET &&
        process.env.OBJECT_STORAGE_ACCESS_KEY &&
        process.env.OBJECT_STORAGE_SECRET_KEY
          ? "configured"
          : "database fallback",
      errorReporting: process.env.ERROR_REPORTING_WEBHOOK_URL
        ? "configured"
        : "missing",
    };
    return NextResponse.json(
      { status: "ok", checks },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { status: "error", checks: { database: "unavailable" } },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
