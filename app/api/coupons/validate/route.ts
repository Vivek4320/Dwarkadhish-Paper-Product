import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { query } from "../../../../lib/db";
import {
  PAGE_PRICES,
  MAX_QUANTITY,
  MIN_ORDER_QUANTITY,
} from "../../../../lib/pricing";
import { couponDiscount } from "../../../../lib/order-rules";
import { rateLimit } from "../../../../lib/operations";

export async function POST(request: Request) {
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || !userId)
    return NextResponse.json(
      { error: "Please sign in first." },
      { status: 401 },
    );
  if (!(await rateLimit(`coupon:${userId}`, 20, 3600)))
    return NextResponse.json(
      { error: "Too many coupon attempts." },
      { status: 429 },
    );
  try {
    const body = await request.json();
    const pages = Number(body.pages);
    const quantity = Number(body.quantity);
    const code =
      typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
    if (
      !(pages in PAGE_PRICES) ||
      !Number.isInteger(quantity) ||
      quantity < MIN_ORDER_QUANTITY ||
      quantity > MAX_QUANTITY ||
      !/^[A-Z0-9_-]{3,32}$/.test(code)
    )
      return NextResponse.json(
        { error: "Invalid coupon or notebook selection." },
        { status: 400 },
      );
    const result = await query<{
      discount_type: "percent" | "fixed";
      discount_value: number;
      min_order_paise: number;
      max_uses: number | null;
      uses: number;
      reserved_uses: number;
      active: boolean;
      expires_at: Date | null;
    }>(
      "SELECT discount_type,discount_value,min_order_paise,max_uses,uses,reserved_uses,active,expires_at FROM coupons WHERE code=$1",
      [code],
    );
    const coupon = result.rows[0];
    const subtotal = (PAGE_PRICES[pages] * quantity + 50) * 100;
    if (
      !coupon ||
      !coupon.active ||
      (coupon.max_uses !== null &&
        coupon.uses + coupon.reserved_uses >= coupon.max_uses) ||
      (coupon.expires_at && coupon.expires_at < new Date()) ||
      subtotal < coupon.min_order_paise
    )
      return NextResponse.json(
        { error: "This coupon is invalid or no longer available." },
        { status: 400 },
      );
    const discountPaise = couponDiscount(
      subtotal,
      coupon.discount_type,
      coupon.discount_value,
    );
    return NextResponse.json({
      code,
      discountPaise,
      discountRupees: discountPaise / 100,
    });
  } catch (error) {
    console.error("Coupon validation failed:", error);
    return NextResponse.json(
      { error: "Could not validate this coupon." },
      { status: 500 },
    );
  }
}
