import { NextResponse } from "next/server";
import { hasAdminSession } from "../../../../lib/admin-auth";
import { query } from "../../../../lib/db";
import { audit } from "../../../../lib/operations";

export async function GET() {
  if (!(await hasAdminSession()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const result = await query(
    "SELECT code,discount_type,discount_value,min_order_paise,max_uses,uses,active,expires_at FROM coupons ORDER BY created_at DESC",
  );
  return NextResponse.json({ coupons: result.rows });
}

export async function PUT(request: Request) {
  try {
    if (!(await hasAdminSession()))
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await request.json();
    const code =
      typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
    const type = body.discountType;
    const value = body.discountValue;
    const minimum = body.minOrderPaise ?? 0;
    const maxUses = body.maxUses ?? null;
    const expiresAt = body.expiresAt ?? null;
    if (
      !/^[A-Z0-9_-]{3,32}$/.test(code) ||
      !["percent", "fixed"].includes(type) ||
      !Number.isSafeInteger(value) ||
      value < 1 ||
      (type === "percent" && value > 100) ||
      !Number.isSafeInteger(minimum) ||
      minimum < 0 ||
      (maxUses !== null && (!Number.isSafeInteger(maxUses) || maxUses < 1)) ||
      (expiresAt !== null && Number.isNaN(Date.parse(expiresAt)))
    )
      return NextResponse.json(
        { error: "Invalid coupon settings." },
        { status: 400 },
      );
    const result = await query(
      "INSERT INTO coupons(code,discount_type,discount_value,min_order_paise,max_uses,expires_at) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(code) DO UPDATE SET discount_type=EXCLUDED.discount_type,discount_value=EXCLUDED.discount_value,min_order_paise=EXCLUDED.min_order_paise,max_uses=EXCLUDED.max_uses,expires_at=EXCLUDED.expires_at,active=true RETURNING code,discount_type,discount_value,min_order_paise,max_uses,uses,active,expires_at",
      [code, type, value, minimum, maxUses, expiresAt],
    );
    await audit("admin", "coupon.saved", "coupon", code, {
      type,
      value,
      minimum,
      maxUses,
    });
    return NextResponse.json({ coupon: result.rows[0] });
  } catch (error) {
    console.error("Coupon update failed:", error);
    return NextResponse.json(
      { error: "Could not save coupon." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await hasAdminSession()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const code =
    new URL(request.url).searchParams.get("code")?.toUpperCase() || "";
  const result = await query(
    "UPDATE coupons SET active=false WHERE code=$1 RETURNING code",
    [code],
  );
  if (!result.rowCount)
    return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
  await audit("admin", "coupon.disabled", "coupon", code);
  return NextResponse.json({ success: true });
}
