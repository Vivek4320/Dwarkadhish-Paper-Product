"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

type Coupon = {
  code: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  min_order_paise: number;
  max_uses: number | null;
  uses: number;
  active: boolean;
  expires_at: string | null;
};

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const field = "rounded-lg border border-[#ddd] bg-white px-3 py-2.5 text-sm";

  async function refresh() {
    const response = await fetch("/api/admin/coupons", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load coupons.");
    setCoupons(data.coupons || []);
    setError("");
  }

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await fetch("/api/admin/coupons", {
          cache: "no-store",
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.error || "Could not load coupons.");
        if (active) {
          setCoupons(data.coupons || []);
          setError("");
        }
      } catch (cause) {
        if (active)
          setError(
            cause instanceof Error ? cause.message : "Could not load coupons.",
          );
      }
    };
    void load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, 30000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  async function saveCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    try {
      const discountType = String(form.get("discountType"));
      const discountInput = Number(form.get("discountValue"));
      const response = await fetch("/api/admin/coupons", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: form.get("code"),
          discountType,
          discountValue:
            discountType === "fixed"
              ? Math.round(discountInput * 100)
              : discountInput,
          minOrderPaise: Math.round(
            Number(form.get("minOrderRupees") || 0) * 100,
          ),
          maxUses: form.get("maxUses") ? Number(form.get("maxUses")) : null,
          expiresAt: form.get("expiresAt") || null,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save coupon.");
      setMessage("Coupon saved.");
      formEl.reset();
      await refresh();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  }

  async function disableCoupon(code: string) {
    setBusy(true);
    try {
      const response = await fetch(
        `/api/admin/coupons?code=${encodeURIComponent(code)}`,
        { method: "DELETE" },
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Could not disable coupon.");
      setMessage("Coupon disabled.");
      await refresh();
    } catch (cause) {
      setMessage(
        cause instanceof Error ? cause.message : "Could not disable coupon.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f7f7] px-4 py-6 text-[#171717] sm:px-7">
      <div className="mx-auto max-w-5xl">
        <nav className="mb-5 flex flex-wrap gap-2 text-xs font-semibold">
          <Link
            href="/admin"
            className="rounded-lg bg-white px-3 py-2 text-[#555]"
          >
            Dashboard
          </Link>
          <Link
            href="/admin/orders"
            className="rounded-lg bg-white px-3 py-2 text-[#555]"
          >
            Orders
          </Link>
          <Link
            href="/admin/customers"
            className="rounded-lg bg-white px-3 py-2 text-[#555]"
          >
            Customers
          </Link>
          <Link
            href="/admin/coupons"
            className="rounded-lg bg-[#d71920] px-3 py-2 text-white"
          >
            Coupons
          </Link>
        </nav>
        <p className="text-xs font-bold uppercase tracking-widest text-[#d71920]">
          Admin
        </p>
        <h1 className="mt-1 text-3xl font-bold">Coupons</h1>
        <p className="mt-2 text-sm text-[#777]">
          Create and disable discount codes.
        </p>
        {error && (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </p>
        )}
        <section className="mt-6 rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-lg font-bold">Create or update coupon</h2>
          <form
            onSubmit={saveCoupon}
            className="mt-5 grid gap-3 sm:grid-cols-2"
          >
            <input
              name="code"
              required
              minLength={3}
              maxLength={32}
              placeholder="Coupon code"
              className={field}
            />
            <select name="discountType" className={field}>
              <option value="percent">Percent off</option>
              <option value="fixed">Rupees off</option>
            </select>
            <input
              name="discountValue"
              type="number"
              required
              min="1"
              placeholder="Discount value"
              className={field}
            />
            <input
              name="maxUses"
              type="number"
              min="1"
              placeholder="Use limit (optional)"
              className={field}
            />
            <input
              name="minOrderRupees"
              type="number"
              min="0"
              placeholder="Minimum order ₹ (optional)"
              className={field}
            />
            <input name="expiresAt" type="date" className={field} />
            <button
              disabled={busy}
              className="rounded-lg bg-[#d71920] px-4 py-3 text-sm font-bold text-white disabled:opacity-50 sm:col-span-2"
            >
              {busy ? "Saving…" : "Save coupon"}
            </button>
          </form>
        </section>
        <section className="mt-5 rounded-2xl border border-[#e5e5e5] bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-lg font-bold">Saved coupons</h2>
          <ul className="mt-4 divide-y">
            {coupons.map((coupon) => (
              <li
                key={coupon.code}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div>
                  <p className="font-bold">
                    {coupon.code}{" "}
                    <span
                      className={`ml-2 rounded-full px-2 py-1 text-[10px] ${coupon.active ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"}`}
                    >
                      {coupon.active ? "Active" : "Disabled"}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-[#666]">
                    {coupon.discount_type === "percent"
                      ? `${coupon.discount_value}% off`
                      : `₹${(coupon.discount_value / 100).toFixed(2)} off`}{" "}
                    · Used {coupon.uses}/{coupon.max_uses ?? "∞"}
                    {coupon.min_order_paise
                      ? ` · Min order ₹${(coupon.min_order_paise / 100).toFixed(0)}`
                      : ""}
                  </p>
                </div>
                {coupon.active && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void disableCoupon(coupon.code)}
                    className="rounded-lg border border-[#d71920] px-3 py-2 text-xs font-semibold text-[#d71920] disabled:opacity-50"
                  >
                    Disable
                  </button>
                )}
              </li>
            ))}
            {!error && coupons.length === 0 && (
              <li className="py-8 text-center text-sm text-[#777]">
                No coupons yet.
              </li>
            )}
          </ul>
        </section>
        {message && (
          <p
            role="status"
            className="mt-4 rounded-lg bg-white p-3 text-sm text-[#555]"
          >
            {message}
          </p>
        )}
      </div>
    </main>
  );
}
