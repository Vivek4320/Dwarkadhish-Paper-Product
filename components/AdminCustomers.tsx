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

const cell =
  "block min-w-0 px-3 py-2 before:mb-1 before:block before:text-[10px] before:font-semibold before:text-[#999] before:content-[attr(data-label)] md:table-cell md:px-4 md:py-4 md:before:hidden";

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
        <nav className="mb-5 grid grid-cols-2 gap-2 text-center text-xs font-semibold sm:flex sm:flex-wrap">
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
        <div className="mt-6 md:overflow-x-auto md:rounded-2xl md:border md:border-[#e7e3df] md:bg-white md:shadow-sm">
          <table className="block w-full text-left text-sm md:table md:min-w-[900px]">
            <thead className="hidden bg-[#f5f3f0] text-xs text-[#666] md:table-header-group">
              <tr>
                {[
                  "Customer",
                  "Mobile",
                  "Email",
                  "Latest delivery address",
                  "Orders",
                  "Last order",
                ].map((heading) => (
                  <th key={heading} className="px-4 py-3">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="block space-y-3 md:table-row-group">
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
                  <tr
                    key={key}
                    className="grid grid-cols-2 rounded-xl border border-[#e7e3df] bg-white py-1 align-top shadow-sm md:table-row md:rounded-none md:border-x-0 md:border-b-0 md:shadow-none"
                  >
                    <td
                      data-label="Customer"
                      className={`${cell} col-span-2 break-words font-semibold`}
                    >
                      {customer.fullName || "Customer"}
                    </td>
                    <td data-label="Mobile" className={`${cell} col-span-2`}>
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
                    <td
                      data-label="Email"
                      className={`${cell} col-span-2 break-all text-xs`}
                    >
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
                    <td
                      data-label="Latest delivery address"
                      className={`${cell} col-span-2 break-words text-xs leading-5 text-[#555] md:max-w-sm`}
                    >
                      {deliveryAddress(customer) || "—"}
                    </td>
                    <td data-label="Orders" className={cell}>
                      {row.order_count}
                    </td>
                    <td
                      data-label="Last order"
                      className={`${cell} text-xs text-[#666]`}
                    >
                      {new Date(row.created_at).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                );
              })}
              {!error && customers.length === 0 && (
                <tr className="block md:table-row">
                  <td
                    colSpan={6}
                    className="block px-4 py-10 text-center text-sm text-[#777] md:table-cell"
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
