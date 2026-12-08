import test from "node:test";
import assert from "node:assert/strict";
import { canTransitionOrder, couponDiscount } from "../lib/order-rules.ts";

test("order lifecycle only permits forward transitions", () => {
  assert.equal(canTransitionOrder("paid", "processing"), true);
  assert.equal(canTransitionOrder("processing", "shipped"), true);
  assert.equal(canTransitionOrder("shipped", "paid"), false);
  assert.equal(canTransitionOrder("delivered", "cancelled"), false);
});

test("coupon discounts are bounded by the subtotal", () => {
  assert.equal(couponDiscount(10000, "percent", 20), 2000);
  assert.equal(couponDiscount(10000, "fixed", 15000), 10000);
  assert.equal(couponDiscount(10000, "percent", 150), 10000);
  assert.equal(couponDiscount(-1, "fixed", 100), 0);
});
