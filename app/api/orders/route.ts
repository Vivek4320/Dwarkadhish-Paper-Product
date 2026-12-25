import { connection, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query } from "../../../lib/db";
import { rateLimit } from "../../../lib/operations";

export async function GET() {
  const requestStartedAt = performance.now();
  const timings: Record<string, number> = {};
  let stageStartedAt = requestStartedAt;
  const markStage = (name: string) => {
    const now = performance.now();
    timings[name] = Math.round(now - stageStartedAt);
    stageStartedAt = now;
  };

  try {
    // This authenticated GET route must run only for a real request, not during prerendering.
    // Cache Components can prerender GET handlers; connection() defers request-bound auth().
    await connection();

    // Use the auth context established by Clerk's Next.js proxy middleware.
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) {
      return NextResponse.json(
        { error: "Please sign in. Your session could not be verified." },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }
    markStage("auth_ms");
    if (!(await rateLimit(`orders:${userId}`, 120, 3600)))
      return NextResponse.json(
        { error: "Too many order-history requests." },
        { status: 429 },
      );

    const result = await query(
      "SELECT id, razorpay_order_id, razorpay_payment_id, amount_paise, refunded_amount_paise, currency, customer, item, status, tracking_number, created_at FROM customer_orders WHERE owner = $1 ORDER BY created_at DESC LIMIT 50",
      ["user:" + userId],
    );

    markStage("database_query_ms");
    const responseBody = { orders: result.rows };
    const responseBytes = Buffer.byteLength(
      JSON.stringify(responseBody),
      "utf8",
    );
    markStage("response_serialization_ms");
    console.info("[orders:list] timing", {
      ...timings,
      response_kb: Math.round((responseBytes / 1024) * 10) / 10,
      order_count: result.rows.length,
      total_ms: Math.round(performance.now() - requestStartedAt),
    });

    return NextResponse.json(responseBody, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("[orders:list] failed", {
      total_ms: Math.round(performance.now() - requestStartedAt),
      ...timings,
    });
    console.error("Order history error:", error);
    return NextResponse.json(
      {
        error:
          "Unable to load order history. Check server authentication and database configuration.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
