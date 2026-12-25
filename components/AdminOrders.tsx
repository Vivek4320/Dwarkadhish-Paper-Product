"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AdminOrderDesignDownload from "./AdminOrderDesignDownload";
import AdminOrderStatus from "./AdminOrderStatus";
import AdminTrackingEditor from "./AdminTrackingEditor";

type Customer = {
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  district?: string;
  state?: string;
  pinCode?: string;
  country?: string;
};
type Order = {
  id: string;
  amount_paise: number;
  currency: string;
  customer: Customer;
  item: {
    category?: string;
    templateName?: string;
    quantity?: number;
    pages?: number;
    [key: string]: unknown;
  };
  status: string;
  tracking_number?: string | null;
  created_at: string;
};

const money = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount / 100);
const addressText = (customer: Customer) =>
  [
    customer.address,
    customer.district || customer.city,
    customer.state,
    customer.pinCode,
    customer.country,
  ]
    .filter(Boolean)
    .join(", ");

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState("");
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch("/api/admin/orders?limit=50&offset=0", {
          cache: "no-store",
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.error || "Could not load orders.");
        if (active) {
          setOrders(data.orders || []);
          setHasMore(Boolean(data.hasMore));
          setError("");
          setUpdatedAt(
            new Date().toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
            }),
          );
        }
      } catch (cause) {
        if (active)
          setError(
            cause instanceof Error ? cause.message : "Could not load orders.",
          );
      }
    };
    void refresh();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 60000);
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  async function loadMoreOrders() {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const response = await fetch(
        `/api/admin/orders?limit=50&offset=${orders.length}`,
        { cache: "no-store" },
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Could not load more orders.");
      setOrders((current) => [...current, ...(data.orders || [])]);
      setHasMore(Boolean(data.hasMore));
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not load more orders.",
      );
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f7f7] px-4 py-6 text-[#171717] sm:px-7">
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#d71920]">
              Admin
            </p>
            <h1 className="mt-1 text-3xl font-bold">Orders</h1>
            <p className="mt-2 text-sm text-[#777]">
              Delivery details and order actions. This page refreshes
              automatically.
            </p>
          </div>
          <p className="text-xs text-[#777]">
            {updatedAt
              ? `Updated ${updatedAt} · Refreshes every 12 seconds`
              : "Loading orders…"}
          </p>
        </div>
        {error && (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </p>
        )}
        <div className="mt-6 space-y-4">
          {orders.map((order) => {
            const address = addressText(order.customer || {});
            return (
              <article
                key={order.id}
                className="rounded-2xl border border-[#e7e3df] bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#f0ece8] pb-4">
                  <div>
                    <p className="text-xs font-semibold text-[#777]">
                      Order #{order.id.slice(0, 8).toUpperCase()} ·{" "}
                      {new Date(order.created_at).toLocaleString("en-IN")}
                    </p>
                    <h2 className="mt-1 text-lg font-bold">
                      {order.customer?.fullName || "Customer"}
                    </h2>
                    <p className="mt-1 text-sm text-[#555]">
                      {order.item?.templateName || "Custom Notebook"} ·{" "}
                      {order.item?.pages || "—"} pages · Qty{" "}
                      {order.item?.quantity || 1}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <strong className="text-lg">
                      {money(order.amount_paise, order.currency)}
                    </strong>
                    <AdminOrderStatus
                      orderId={order.id}
                      status={order.status}
                    />
                  </div>
                </div>
                <div className="grid gap-4 pt-4 md:grid-cols-2">
                  <section>
                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#888]">
                      Delivery details
                    </h3>
                    <p className="mt-2 text-sm font-semibold">
                      {order.customer?.fullName || "Customer"}
                    </p>
                    {order.customer?.phone && (
                      <a
                        className="mt-1 block text-sm font-semibold text-[#d71920]"
                        href={`tel:${order.customer.phone}`}
                      >
                        ☎ {order.customer.phone}
                      </a>
                    )}
                    {order.customer?.email && (
                      <p className="mt-1 text-xs text-[#666]">
                        {order.customer.email}
                      </p>
                    )}
                    <p className="mt-2 text-sm leading-6 text-[#514B47]">
                      {address || "Delivery address not recorded"}
                    </p>
                  </section>
                  <section className="flex flex-col gap-3 md:items-end">
                    <div className="flex flex-wrap gap-2">
                      <AdminOrderDesignDownload order={order} />
                    </div>
                    <div className="w-full max-w-sm">
                      <AdminTrackingEditor
                        orderId={order.id}
                        initialTrackingNumber={order.tracking_number}
                      />
                    </div>
                  </section>
                </div>
              </article>
            );
          })}
          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => void loadMoreOrders()}
                disabled={loadingMore}
                className="min-h-11 rounded-lg border border-[#d71920] px-5 text-sm font-bold text-[#d71920] disabled:opacity-60"
              >
                {loadingMore ? "Loading..." : "Load more orders"}
              </button>
            </div>
          )}
          {!error && orders.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#ddd] bg-white p-12 text-center text-sm text-[#777]">
              No orders yet.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
