"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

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
type CustomerRow = {
  customer: Customer;
  created_at: string;
  order_count: number;
};

const deliveryAddress = (customer: Customer) =>
  [
    customer.address,
    customer.district || customer.city,
    customer.state,
    customer.pinCode,
    customer.country,
  ]
    .filter(Boolean)
    .join(", ");

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState("");

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch("/api/admin/customers", {
          cache: "no-store",
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.error || "Could not load customers.");
        if (active) {
          setCustomers(data.customers || []);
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
            cause instanceof Error
              ? cause.message
              : "Could not load customers.",
          );
      }
    };
    void refresh();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 15000);
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#f7f7f7] px-4 py-6 text-[#171717] sm:px-7">
      <div className="mx-auto max-w-[1300px]">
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
            className="rounded-lg bg-[#d71920] px-3 py-2 text-white"
          >
            Customers
          </Link>
          <Link
            href="/admin/coupons"
            className="rounded-lg bg-white px-3 py-2 text-[#555]"
          >
            Coupons
          </Link>
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#d71920]">
              Admin
            </p>
            <h1 className="mt-1 text-3xl font-bold">Customers</h1>
            <p className="mt-2 text-sm text-[#777]">
              Customer contact and latest delivery details.
            </p>
          </div>
          <p className="text-xs text-[#777]">
            {updatedAt
              ? `Updated ${updatedAt} · Refreshes every 15 seconds`
              : "Loading customers…"}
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
        <div className="mt-6 overflow-x-auto rounded-2xl border border-[#e7e3df] bg-white shadow-sm">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-[#f5f3f0] text-xs text-[#666]">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Mobile</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Latest delivery address</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Last order</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((row) => {
                const customer =
                  typeof row.customer === "string"
                    ? (JSON.parse(row.customer) as Customer)
                    : row.customer || {};
                const key =
                  customer.email ||
                  customer.phone ||
                  `${customer.fullName || "customer"}-${row.created_at}`;
                return (
                  <tr key={key} className="border-t border-[#f0ece8] align-top">
                    <td className="px-4 py-4 font-semibold">
                      {customer.fullName || "Customer"}
                    </td>
                    <td className="px-4 py-4">
                      {customer.phone ? (
                        <a
                          className="font-semibold text-[#d71920]"
                          href={`tel:${customer.phone}`}
                        >
                          {customer.phone}
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-4 text-xs">
                      {customer.email ? (
                        <a
                          href={`mailto:${customer.email}`}
                          className="text-[#555]"
                        >
                          {customer.email}
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="max-w-sm px-4 py-4 text-xs leading-5 text-[#555]">
                      {deliveryAddress(customer) || "—"}
                    </td>
                    <td className="px-4 py-4">{row.order_count}</td>
                    <td className="px-4 py-4 text-xs text-[#666]">
                      {new Date(row.created_at).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                );
              })}
              {!error && customers.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-[#777]"
                  >
                    No customers recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
