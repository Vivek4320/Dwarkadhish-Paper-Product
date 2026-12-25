import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createHash } from "node:crypto";
import { query } from "../../../../lib/db";
import {
  MAX_PHOTO_BYTES,
  ownsPhoto,
  savePhoto,
  sniffImageType,
} from "../../../../lib/photo-store";
import {
  PAGE_PRICES,
  MAX_QUANTITY,
  MIN_ORDER_QUANTITY,
} from "../../../../lib/pricing";
import { rateLimit, reportError } from "../../../../lib/operations";

async function storeCheckoutPhoto(
  value: unknown,
  owner: string,
): Promise<string | null> {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string")
    throw new Error("A customer photo is invalid.");
  if (!value.startsWith("data:")) {
    const existing = value.match(/^\/api\/photos\/([0-9a-f-]{36})$/i);
    if (existing && (await ownsPhoto(owner, existing[1]))) return value;
    throw new Error("Please upload your cover photo again.");
  }
  const match = value.match(
    /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/,
  );
  if (!match) throw new Error("A customer photo has an unsupported format.");
  const mime = match[1];
  const data = Buffer.from(match[2], "base64");
  if (
    !data.length ||
    data.length > MAX_PHOTO_BYTES ||
    sniffImageType(data) !== mime
  ) {
    throw new Error("A customer photo is invalid or exceeds 5 MB.");
  }
  const id = await savePhoto(owner, mime, data, "customer-photos");
  return "/api/photos/" + id;
}

export async function POST(request: Request) {
  const requestStartedAt = performance.now();
  const timings: Record<string, number> = {};
  let stageStartedAt = requestStartedAt;
  const markStage = (name: string) => {
    const now = performance.now();
    timings[name] = Math.round(now - stageStartedAt);
    stageStartedAt = now;
  };

  try {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId)
      return NextResponse.json(
        { error: "Please sign in before checkout." },
        { status: 401 },
      );
    if (!(await rateLimit(`checkout:${userId}`, 10, 3600)))
      return NextResponse.json(
        { error: "Too many checkout attempts. Please try again later." },
        { status: 429 },
      );
    markStage("auth_and_rate_limit_ms");
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret)
      return NextResponse.json(
        { error: "Razorpay keys are not configured on the server." },
        { status: 503 },
      );
    if (!keyId.startsWith("rzp_test_"))
      return NextResponse.json(
        {
          error:
            "This integration is configured for Razorpay Test Mode keys only.",
        },
        { status: 400 },
      );

    const body = await request.json();
    if (body.termsAccepted !== true) {
      return NextResponse.json(
        {
          error:
            "Accept the Terms & Conditions and Return & Refund Policy before payment.",
        },
        { status: 400 },
      );
    }
    await query(`WITH expired AS (
      SELECT idempotency_key,reservation_sku,reservation_quantity,coupon_code,coupon_reserved
      FROM payment_attempts WHERE expires_at < now() AND status IN ('created','creating')
        AND (reservation_quantity>0 OR coupon_reserved) FOR UPDATE
    ), marked AS (
      UPDATE payment_attempts p SET reservation_quantity=0,coupon_reserved=false,status='expired'
      FROM expired e WHERE p.idempotency_key=e.idempotency_key RETURNING p.idempotency_key
    ), inventory_release AS (
      UPDATE inventory i SET reserved=GREATEST(0,i.reserved-e.reservation_quantity),updated_at=now()
      FROM expired e JOIN marked m ON m.idempotency_key=e.idempotency_key
      WHERE i.sku=e.reservation_sku AND e.reservation_quantity>0 RETURNING i.sku
    ), coupon_release AS (
      UPDATE coupons c SET reserved_uses=GREATEST(0,c.reserved_uses-e.n)
      FROM (SELECT x.coupon_code,count(*)::int AS n FROM expired x JOIN marked m ON m.idempotency_key=x.idempotency_key
            WHERE x.coupon_reserved AND x.coupon_code IS NOT NULL GROUP BY x.coupon_code) e
      WHERE c.code=e.coupon_code RETURNING c.code
    ) SELECT 1`);
    markStage("expired_reservation_cleanup_ms");
    const pages = Number(body.pages);
    const quantity = Number(body.quantity);
    const idempotencyKey =
      typeof body.idempotencyKey === "string" ? body.idempotencyKey : "";
    if (!/^[0-9a-f-]{36}$/i.test(idempotencyKey))
      return NextResponse.json(
        { error: "Invalid checkout request key." },
        { status: 400 },
      );
    if (
      !Number.isInteger(pages) ||
      !(pages in PAGE_PRICES) ||
      !Number.isInteger(quantity) ||
      quantity < MIN_ORDER_QUANTITY ||
      quantity > MAX_QUANTITY
    )
      return NextResponse.json(
        { error: "Invalid notebook selection." },
        { status: 400 },
      );
    const customer = body.customer;
    const required = [
      "fullName",
      "email",
      "phone",
      "address",
      "city",
      "state",
      "pinCode",
      "country",
    ];
    if (
      !customer ||
      required.some(
        (field) =>
          typeof customer[field] !== "string" || !customer[field].trim(),
      )
    )
      return NextResponse.json(
        { error: "Complete your contact and delivery details first." },
        { status: 400 },
      );
    if (
      customer.fullName.length > 120 ||
      customer.email.length > 254 ||
      customer.address.length > 500
    )
      return NextResponse.json(
        { error: "Some customer details are too long." },
        { status: 400 },
      );
    const submittedItem = body.item;
    if (
      !submittedItem ||
      Number(submittedItem.pages) !== pages ||
      Number(submittedItem.quantity) !== quantity
    )
      return NextResponse.json(
        { error: "Invalid notebook details." },
        { status: 400 },
      );
    const unitPrice = PAGE_PRICES[pages];
    const originalItemForHash = {
      ...submittedItem,
      pages,
      quantity,
      unitPrice,
      total: unitPrice * quantity,
    };
    let item = { ...originalItemForHash };
    const couponCode =
      typeof body.couponCode === "string" && body.couponCode.trim()
        ? body.couponCode.trim().toUpperCase()
        : null;
    const prior = await query<{
      request_hash: string;
      razorpay_order_id: string | null;
      amount_paise: number;
      status: string;
      coupon_code: string | null;
      coupon_reserved: boolean;
    }>(
      "SELECT request_hash,razorpay_order_id,amount_paise,status,coupon_code,coupon_reserved FROM payment_attempts WHERE idempotency_key=$1",
      [idempotencyKey],
    );
    markStage("existing_attempt_lookup_ms");
    if (prior.rows[0]) {
      const p = prior.rows[0];
      const retryHash = createHash("sha256")
        .update(
          JSON.stringify({
            userId,
            amount: p.amount_paise,
            customer,
            item: originalItemForHash,
            couponCode,
          }),
        )
        .digest("hex");
      if (p.request_hash !== retryHash)
        return NextResponse.json(
          {
            error: "Checkout key was already used for different order details.",
          },
          { status: 409 },
        );
      if (!p.razorpay_order_id || p.status !== "created")
        return NextResponse.json(
          {
            error:
              "This payment attempt is still being prepared. Please retry shortly.",
          },
          { status: 409 },
        );
      console.info("[checkout:create-order] timing", {
        ...timings,
        total_ms: Math.round(performance.now() - requestStartedAt),
        result: "idempotent_reuse",
      });
      return NextResponse.json({
        orderId: p.razorpay_order_id,
        amount: p.amount_paise,
        currency: "INR",
        keyId,
      });
    }

    const subtotal = (PAGE_PRICES[pages] * quantity + 50) * 100;
    let discount = 0;
    if (couponCode) {
      const coupon = await query<{
        discount_type: string;
        discount_value: number;
        min_order_paise: number;
        max_uses: number | null;
        uses: number;
        reserved_uses: number;
        active: boolean;
        expires_at: Date | null;
      }>(
        "SELECT discount_type,discount_value,min_order_paise,max_uses,uses,reserved_uses,active,expires_at FROM coupons WHERE code=$1",
        [couponCode],
      );
      const c = coupon.rows[0];
      if (
        !c ||
        !c.active ||
        (c.max_uses !== null && c.uses + c.reserved_uses >= c.max_uses) ||
        (c.expires_at && c.expires_at < new Date()) ||
        subtotal < c.min_order_paise
      )
        return NextResponse.json(
          { error: "This coupon is invalid or no longer available." },
          { status: 400 },
        );
      discount =
        c.discount_type === "percent"
          ? Math.floor((subtotal * Math.min(c.discount_value, 100)) / 100)
          : Math.min(subtotal, c.discount_value);
    }
    markStage("coupon_validation_ms");
    const amount = subtotal - discount;
    const requestHash = createHash("sha256")
      .update(
        JSON.stringify({
          userId,
          amount,
          customer,
          item: originalItemForHash,
          couponCode,
        }),
      )
      .digest("hex");

    // Store original customer uploads as private objects before persisting the order.
    item = {
      ...item,
      uploadedImage: await storeCheckoutPhoto(
        item.uploadedImage,
        "user:" + userId,
      ),
      backUploadedImage: await storeCheckoutPhoto(
        item.backUploadedImage,
        "user:" + userId,
      ),
    };

    const savedAttempt = await query(
      "INSERT INTO payment_attempts(idempotency_key,owner,request_hash,amount_paise,customer,item,coupon_code) VALUES($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7) ON CONFLICT DO NOTHING RETURNING idempotency_key",
      [
        idempotencyKey,
        `user:${userId}`,
        requestHash,
        amount,
        JSON.stringify(customer),
        JSON.stringify({
          ...item,
          pages,
          quantity,
          couponDiscountPaise: discount,
        }),
        couponCode,
      ],
    );
    if (!savedAttempt.rowCount)
      return NextResponse.json(
        { error: "This payment attempt is already being prepared." },
        { status: 409 },
      );

    markStage("payment_attempt_insert_ms");
    const inventoryRow = await query<{ sku: string }>(
      "SELECT sku FROM inventory WHERE sku=$1",
      [String(pages)],
    );
    let reserved = false;
    if (inventoryRow.rowCount) {
      const reservation = await query(
        "UPDATE inventory SET reserved=reserved+$2,updated_at=now() WHERE sku=$1 AND stock-reserved >= $2 RETURNING sku",
        [String(pages), quantity],
      );
      if (!reservation.rowCount) {
        await query("DELETE FROM payment_attempts WHERE idempotency_key=$1", [
          idempotencyKey,
        ]);
        return NextResponse.json(
          { error: "Not enough inventory is available for this notebook." },
          { status: 409 },
        );
      }
      reserved = true;
      await query(
        "UPDATE payment_attempts SET reservation_sku=$2,reservation_quantity=$3 WHERE idempotency_key=$1",
        [idempotencyKey, String(pages), quantity],
      );
    }
    if (couponCode) {
      const reservation = await query(
        "UPDATE coupons SET reserved_uses=reserved_uses+1 WHERE code=$1 AND active=true AND (max_uses IS NULL OR uses+reserved_uses<max_uses) RETURNING code",
        [couponCode],
      );
      if (!reservation.rowCount) {
        if (reserved)
          await query(
            "UPDATE inventory SET reserved=GREATEST(0,reserved-$2),updated_at=now() WHERE sku=$1",
            [String(pages), quantity],
          );
        await query("DELETE FROM payment_attempts WHERE idempotency_key=$1", [
          idempotencyKey,
        ]);
        return NextResponse.json(
          { error: "This coupon has reached its usage limit." },
          { status: 409 },
        );
      }
      await query(
        "UPDATE payment_attempts SET coupon_reserved=true WHERE idempotency_key=$1",
        [idempotencyKey],
      );
    }

    markStage("inventory_and_coupon_reservation_ms");
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const gatewayResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount,
        currency: "INR",
        receipt: `dwp_${idempotencyKey.replaceAll("-", "").slice(0, 32)}`,
        notes: {
          pages: String(pages),
          quantity: String(quantity),
          checkout_key: idempotencyKey,
        },
      }),
      cache: "no-store",
    });
    const gatewayOrder = await gatewayResponse.json();
    markStage("razorpay_order_api_ms");
    if (!gatewayResponse.ok) {
      if (reserved)
        await query(
          "UPDATE inventory SET reserved=GREATEST(0,reserved-$2),updated_at=now() WHERE sku=$1",
          [String(pages), quantity],
        );
      if (couponCode)
        await query(
          "UPDATE coupons SET reserved_uses=GREATEST(0,reserved_uses-1) WHERE code=$1",
          [couponCode],
        );
      await query("DELETE FROM payment_attempts WHERE idempotency_key=$1", [
        idempotencyKey,
      ]);
      console.error("Razorpay order creation failed:", gatewayOrder);
      return NextResponse.json(
        { error: "Razorpay could not create the order." },
        { status: 502 },
      );
    }
    await query(
      "UPDATE payment_attempts SET razorpay_order_id=$2,status='created' WHERE idempotency_key=$1",
      [idempotencyKey, gatewayOrder.id],
    );
    await query(
      "INSERT INTO customer_orders(owner,razorpay_order_id,amount_paise,currency,customer,item,status) VALUES($1,$2,$3,$4,$5::jsonb,$6::jsonb,'pending') ON CONFLICT(razorpay_order_id) DO NOTHING",
      [
        `user:${userId}`,
        gatewayOrder.id,
        amount,
        "INR",
        JSON.stringify(customer),
        JSON.stringify({
          ...item,
          pages,
          quantity,
          couponCode,
          couponDiscountPaise: discount,
        }),
      ],
    );
    markStage("final_database_persistence_ms");
    console.info("[checkout:create-order] timing", {
      ...timings,
      total_ms: Math.round(performance.now() - requestStartedAt),
      result: "created",
    });
    return NextResponse.json({
      orderId: gatewayOrder.id,
      amount: gatewayOrder.amount,
      currency: gatewayOrder.currency,
      keyId,
    });
  } catch (error) {
    console.error("[checkout:create-order] failed", {
      total_ms: Math.round(performance.now() - requestStartedAt),
      ...timings,
    });
    await reportError(error, { route: "/api/razorpay/create-order" });
    return NextResponse.json(
      { error: "Could not create Razorpay order." },
      { status: 500 },
    );
  }
}
