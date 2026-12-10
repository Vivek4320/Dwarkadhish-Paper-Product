"use client";

import { useEffect, useState, type FormEvent } from "react";

type InventoryRow = { sku: string; stock: number; reserved: number };
type Coupon = {
  code: string;
  discount_type: string;
  discount_value: number;
  active: boolean;
  uses: number;
  max_uses: number | null;
};
type AuditLog = {
  id: string;
  actor: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: unknown;
  created_at: string;
};

export default function AdminOperations() {
  const [inventory, setInventory] = useState<InventoryRow[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function refresh() {
    const [stock, discounts, auditResponse] = await Promise.all([
      fetch("/api/admin/inventory"),
      fetch("/api/admin/coupons"),
      fetch("/api/admin/audit-logs"),
    ]);
    const a = await stock.json();
    const b = await discounts.json();
    const c = await auditResponse.json();
    if (!stock.ok || !discounts.ok || !auditResponse.ok)
      throw new Error(
        a.error || b.error || c.error || "Could not load settings.",
      );
    setInventory(a.inventory);
    setCoupons(b.coupons);
    setLogs(c.logs);
  }
  // Load persisted admin settings from the API after the page is hydrated.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => {
    void refresh().catch((e) => setMessage(e.message));
  }, []);
  async function saveInventory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    try {
      const response = await fetch("/api/admin/inventory", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku: form.get("sku"),
          stock: Number(form.get("stock")),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMessage("Inventory saved.");
      formEl.reset();
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  }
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
      if (!response.ok) throw new Error(data.error);
      setMessage("Coupon saved.");
      formEl.reset();
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  }
  async function disableCoupon(code: string) {
    const response = await fetch(
      `/api/admin/coupons?code=${encodeURIComponent(code)}`,
      { method: "DELETE" },
    );
    const data = await response.json();
    setMessage(response.ok ? "Coupon disabled." : data.error);
    if (response.ok) await refresh();
  }
  const field = "rounded-lg border border-[#ddd] bg-white px-3 py-2 text-sm";
  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
        <h2 className="text-lg font-bold">Notebook stock</h2>
        <form
          onSubmit={saveInventory}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          <select name="sku" required className={field}>
            {[200, 184, 160, 144, 104].map((pages) => (
              <option key={pages} value={pages}>
                {pages} pages
              </option>
            ))}
          </select>
          <input
            name="stock"
            required
            type="number"
            min="0"
            max="100000"
            placeholder="Units in stock"
            className={field}
          />
          <button
            disabled={busy}
            className="col-span-full rounded-lg bg-[#d71920] px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
          >
            Save stock
          </button>
        </form>
        <ul className="mt-5 divide-y text-sm">
          {inventory.map((row) => (
            <li key={row.sku} className="flex justify-between py-2">
              <span>{row.sku} pages</span>
              <span>
                {row.stock} total · {row.reserved} reserved
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl border border-[#e5e5e5] bg-white p-5 lg:col-span-2">
        <h2 className="text-lg font-bold">Recent audit activity</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b text-[#777]">
                <th className="py-2">When</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Record</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((entry) => (
                <tr key={entry.id} className="border-b last:border-0">
                  <td className="py-2">
                    {new Date(entry.created_at).toLocaleString("en-IN")}
                  </td>
                  <td>{entry.actor}</td>
                  <td>{entry.action}</td>
                  <td>
                    {entry.entity_type} {entry.entity_id || ""}
                  </td>
                  <td className="max-w-[220px] truncate">
                    {JSON.stringify(entry.details)}
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-4 text-[#777]">
                    No recorded activity yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <section className="rounded-2xl border border-[#e5e5e5] bg-white p-5">
        <h2 className="text-lg font-bold">Discount coupons</h2>
        <form
          onSubmit={saveCoupon}
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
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
            placeholder="Discount"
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
            placeholder="Minimum order ₹"
            className={field}
          />
          <input name="expiresAt" type="date" className={field} />
          <button
            disabled={busy}
            className="col-span-full rounded-lg bg-[#d71920] px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
          >
            Save coupon
          </button>
        </form>
        <ul className="mt-5 divide-y text-sm">
          {coupons.map((coupon) => (
            <li
              key={coupon.code}
              className="flex items-center justify-between gap-2 py-2"
            >
              <span>
                {coupon.code} ·{" "}
                {coupon.discount_type === "percent"
                  ? `${coupon.discount_value}%`
                  : `₹${(coupon.discount_value / 100).toFixed(2)}`}{" "}
                · {coupon.uses}/{coupon.max_uses ?? "∞"} uses
              </span>
              {coupon.active && (
                <button
                  onClick={() => void disableCoupon(coupon.code)}
                  className="text-xs font-semibold text-[#d71920]"
                >
                  Disable
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
      {message && (
        <p
          role="status"
          className="lg:col-span-2 rounded-lg bg-white p-3 text-sm text-[#555]"
        >
          {message}
        </p>
      )}
    </div>
  );
}
