import { NextResponse } from "next/server";
import { hasAdminSession } from "../../../../../lib/admin-auth";
import { sendAdminTelegramTestAlert } from "../../../../../lib/admin-telegram";

export async function POST() {
  if (!(await hasAdminSession())) {
    return NextResponse.json(
      { error: "Admin sign-in required." },
      { status: 401 },
    );
  }
  try {
    await sendAdminTelegramTestAlert();
    return NextResponse.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Could not send Telegram test alert.";
    console.error("Telegram test alert failed:", message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
