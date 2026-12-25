"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import AdminOrderDesignDownload from "./AdminOrderDesignDownload";
import AdminTrackingEditor from "./AdminTrackingEditor";
import AdminOrderStatus from "./AdminOrderStatus";
import AdminPushSettings from "./AdminPushSettings";
import AdminTelegramTest from "./AdminTelegramTest";
import type { PhotoFitMode } from "../lib/templates";

type DashboardOrder = {
  id: string;
  amount_paise: number;
  currency: string;
  customer: { fullName?: string; email?: string; phone?: string };
  item: {
    category?: "classic" | "nature" | "birthday";
    templateName?: string;
    templateId?: string;
    quantity?: number;
    pages?: number;
    uploadedImage?: string | null;
    backUploadedImage?: string | null;
    coverText?: string;
    backCoverText?: string;
    frontTextColor?: string;
    backTextColor?: string;
    frontBold?: boolean;
    backBold?: boolean;
    frontItalic?: boolean;
    backItalic?: boolean;
    frontTextPosition?: { x: number; y: number };
    backTextPosition?: { x: number; y: number };
    frontTextSize?: number;
    backTextSize?: number;
    frontZoom?: number;
    backZoom?: number;
    frontPhotoFit?: PhotoFitMode;
    backPhotoFit?: PhotoFitMode;
    frontPhotoPosition?: { x: number; y: number };
    backPhotoPosition?: { x: number; y: number };
  };
  status: string;
  tracking_number?: string | null;
  created_at: string;
};

type Props = {
  orders: DashboardOrder[];
  totalOrders: number;
  totalRevenue: number;
  customerCount: number;
  productCount: number;
  weeklySales: { label: string; amount: number }[];
  databaseError?: boolean;
};

const money = (paise: number, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(paise / 100);

const dateLabel = (value: string) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });

function statusStyle(status: string) {
  const value = status.toLowerCase();
  if (["paid", "delivered", "captured", "completed"].includes(value))
    return "bg-emerald-50 text-emerald-700";
  if (["processing", "created", "pending"].includes(value))
    return "bg-amber-50 text-amber-700";
  if (["shipped", "dispatched"].includes(value))
    return "bg-blue-50 text-blue-700";
  return "bg-rose-50 text-rose-700";
}

const cell =
  "block min-w-0 px-3 py-2 before:mb-1 before:block before:text-[10px] before:font-semibold before:text-[#999] before:content-[attr(data-label)] md:table-cell md:py-4 md:before:hidden";

export default function AdminDashboard({
  orders,
  totalOrders,
  totalRevenue,
  customerCount,
  productCount,
  weeklySales,
  databaseError = false,
}: Props) {
  const [search, setSearch] = useState("");
  const [range, setRange] = useState("7");
  const [menuOpen, setMenuOpen] = useState(false);
  const { signOut } = useClerk();
  const router = useRouter();

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 20000);
    return () => window.clearInterval(timer);
  }, [router]);

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return orders;
    return orders.filter((order) =>
      [
        order.id,
        order.customer?.fullName,
        order.customer?.email,
        order.customer?.phone,
        order.item?.templateName,
        order.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [orders, search]);

  const statusCounts = useMemo(() => {
    return orders.reduce(
      (counts, order) => {
        const status = order.status.toLowerCase();
        if (["paid", "captured", "delivered", "completed"].includes(status))
          counts.completed += 1;
        else if (["shipped", "dispatched"].includes(status))
          counts.shipped += 1;
        else if (["processing", "created", "pending"].includes(status))
          counts.processing += 1;
        else counts.other += 1;
        return counts;
      },
      { completed: 0, shipped: 0, processing: 0, other: 0 },
    );
  }, [orders]);

  const chartValues = range === "7" ? weeklySales.slice(-7) : weeklySales;
  const maxSales = Math.max(1, ...chartValues.map((day) => day.amount));

  return (
    <div className="min-h-screen bg-[#f7f7f7] text-[#171717]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[238px] flex-col overflow-y-auto border-r border-[#eee5d8] bg-[#fffdf9] px-3 py-5 text-[#211f1f] shadow-[8px_0_30px_rgba(33,31,31,0.04)] transition-transform lg:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <Link
          href="/admin"
          className="flex flex-col items-center border-b border-[#eee5d8] pb-6"
          aria-label="Dwarkadhish Paper Products dashboard"
        >
          <span className="grid h-[104px] w-full place-items-center rounded-xl bg-white p-2">
            <Image
              src="/logo-web.webp"
              alt="Dwarkadhish Paper Products"
              width={180}
              height={180}
              priority
              className="h-[88px] w-[88px] object-contain"
            />
          </span>
        </Link>
        <nav className="mt-7 space-y-1 text-sm">
          <a
            href="#overview"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-3 rounded-lg bg-[#d9252b] px-4 py-3 font-semibold text-white shadow-sm"
          >
            <span>⌂</span>Dashboard
          </a>
          <Link
            href="/admin/orders"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-[#514b45] transition-colors hover:bg-[#f5eee3] hover:text-[#d9252b]"
          >
            <span
              aria-hidden="true"
              className="grid h-5 w-5 place-items-center"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m4.3 7.7 7.7 4.4 7.7-4.4M12 21v-8.9"
                />
              </svg>
            </span>
            Orders
          </Link>
          <Link
            href="/products"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-[#514b45] transition-colors hover:bg-[#f5eee3] hover:text-[#d9252b]"
          >
            <span>⬡</span>Products
          </Link>
          <Link
            href="/admin/customers"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-[#514b45] transition-colors hover:bg-[#f5eee3] hover:text-[#d9252b]"
          >
            <span>♙</span>Customers
          </Link>
          <Link
            href="/admin/coupons"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-[#514b45] transition-colors hover:bg-[#f5eee3] hover:text-[#d9252b]"
          >
            <span>%</span>Coupons
          </Link>
        </nav>
      </aside>

      {menuOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}

      <main className="min-h-screen lg:pl-[238px]">
        <header className="sticky top-0 z-20 flex h-[62px] items-center justify-between gap-3 border-b border-[#eaeaea] bg-white px-4 sm:px-7">
          <div
            className="sticky top-0 z-20 border-b border-[#eaeaea] bg-white px-3 py-2.5 sm:px-7"
            style={{
              display: "flex",
              flexWrap: "nowrap",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div
              className="h-10 rounded-lg border border-[#e4e4e4] px-3 text-[#777]"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                flex: "1 1 0%",
                minWidth: 0,
                maxWidth: 450,
              }}
            >
              <span aria-hidden="true" className="shrink-0 text-xl">
                ⌕
              </span>
              <input
                type="search"
                aria-label="Search orders"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search orders..."
                style={{
                  flex: 1,
                  minWidth: 0,
                  width: "100%",
                  height: "100%",
                  margin: 0,
                  padding: 0,
                  border: 0,
                  outline: "none",
                  background: "transparent",
                  fontSize: 16,
                }}
              />
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-3">
              <span className="hidden text-xs text-[#777] sm:inline">
                Admin
              </span>
              <button
                type="button"
                onClick={() => window.alert("Hii")}
                className="h-10 rounded-lg border border-[#e5e5e5] px-3 text-xs font-semibold text-[#444]"
              >
                Hii
              </button>
              <button
                type="button"
                onClick={() => void signOut({ redirectUrl: "/" })}
                className="h-10 rounded-lg border border-[#e5e5e5] px-3 text-xs font-semibold text-[#444]"
              >
                Logout
              </button>
            </div>
          </div>
        </header>
        <div className="px-4 pt-4 sm:px-7">
          <AdminPushSettings />
        </div>
        <div className="px-4 pt-3 sm:px-7">
          <AdminTelegramTest />
        </div>

        <div id="overview" className="mx-auto max-w-[1680px] px-4 py-6 sm:px-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-[#df151d]">Welcome Back,</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-[31px]">
                Dwarkadhish Paper Products
              </h1>
              <p className="mt-2 text-sm text-[#858585]">
                Manage your products, orders, customers and website content from
                here.
              </p>
            </div>
            <div className="rounded-lg border border-[#e6e6e6] bg-white px-4 py-3">
              <p className="text-xs font-bold text-[#555]">Today</p>
              <p className="mt-1 text-xs text-[#777]">
                {new Date().toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          {databaseError && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
            >
              Dashboard data could not be loaded. Check the database connection
              and try refreshing.
            </div>
          )}

          <section className="mt-5 grid grid-cols-2 gap-3 sm:mt-7 xl:grid-cols-4">
            <article className="rounded-xl border border-[#f9e8e8] bg-gradient-to-br from-[#fff0f0] to-white p-5">
              <p className="text-xs text-[#555]">Total Orders</p>
              <p className="mt-2 text-3xl font-bold">
                {totalOrders.toLocaleString("en-IN")}
              </p>
              <p className="mt-2 text-xs text-[#888]">All recorded orders</p>
            </article>
            <article className="rounded-xl border border-[#f4ead2] bg-gradient-to-br from-[#fff9e9] to-white p-5">
              <p className="text-xs text-[#555]">Total Customers</p>
              <p className="mt-2 text-3xl font-bold">
                {customerCount.toLocaleString("en-IN")}
              </p>
              <p className="mt-2 text-xs text-[#888]">
                Unique customer records
              </p>
            </article>
            <article className="rounded-xl border border-[#eee] bg-gradient-to-br from-[#f8f8f8] to-white p-5">
              <p className="text-xs text-[#555]">Products in Catalogue</p>
              <p className="mt-2 text-3xl font-bold">
                {productCount.toLocaleString("en-IN")}
              </p>
              <p className="mt-2 text-xs text-[#888]">
                Current website product listings
              </p>
            </article>
            <article className="rounded-xl border border-[#f4ead2] bg-gradient-to-br from-[#fff9e9] to-white p-5">
              <p className="text-xs text-[#555]">Total Revenue</p>
              <p className="mt-2 text-2xl font-bold">{money(totalRevenue)}</p>
              <p className="mt-2 text-xs text-[#888]">Recorded payments</p>
            </article>
          </section>

          <section className="mt-5 grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,.9fr)]">
            <article className="rounded-xl border border-[#eaeaea] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-bold">Sales Overview</h2>
                <select
                  value={range}
                  onChange={(event) => setRange(event.target.value)}
                  className="rounded-md border border-[#e5e5e5] bg-white px-3 py-2 text-xs outline-none"
                >
                  <option value="7">Last 7 Days</option>
                  <option value="30">Last 30 Days</option>
                </select>
              </div>
              <div className="mt-7 flex h-48 items-end gap-2 border-b border-l border-[#eee] px-2 sm:gap-3">
                {chartValues.map((day) => (
                  <div
                    key={day.label}
                    className="flex h-full min-w-0 flex-1 flex-col justify-end"
                  >
                    <div
                      title={money(day.amount)}
                      className="w-full rounded-t bg-gradient-to-t from-[#c90d16] to-[#ffb7b9]"
                      style={{
                        height: `${Math.max(day.amount ? 5 : 0, (day.amount / maxSales) * 100)}%`,
                      }}
                    />
                    <span className="mt-2 truncate text-center text-[9px] text-[#777]">
                      {day.label}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-[#888]">
                Revenue from recorded customer orders
              </p>
            </article>

            <article className="rounded-xl border border-[#eaeaea] bg-white p-5">
              <h2 className="font-bold">Order Status</h2>
              <div className="mt-6 space-y-5">
                {[
                  ["Paid / Completed", statusCounts.completed, "#d9ad4e"],
                  ["Processing", statusCounts.processing, "#df151d"],
                  ["Shipped", statusCounts.shipped, "#222"],
                  ["Other", statusCounts.other, "#999"],
                ].map(([label, count, color]) => (
                  <div key={String(label)}>
                    <div className="mb-2 flex justify-between gap-3 text-xs">
                      <span className="text-[#666]">{label}</span>
                      <strong>{Number(count)}</strong>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#f1f1f1]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${totalOrders ? (Number(count) / totalOrders) * 100 : 0}%`,
                          backgroundColor: String(color),
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-xs text-[#888]">
                {totalOrders} orders in total
              </p>
            </article>
          </section>

          <section
            id="recent-orders"
            className="mt-5 rounded-xl border border-[#eaeaea] bg-white p-4 sm:p-5"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-bold">Recent Orders</h2>
              <Link
                href="/admin/orders"
                className="text-xs font-semibold text-[#df151d]"
              >
                View All →
              </Link>
            </div>
            <div className="md:overflow-x-auto">
              <table className="block w-full border-collapse text-left text-xs md:table md:min-w-[900px]">
                <thead className="hidden bg-[#f6f6f6] text-[#666] md:table-header-group">
                  <tr>
                    {[
                      "Order ID",
                      "Customer",
                      "Product",
                      "Amount",
                      "Status",
                      "Order Actions",
                      "Date",
                      "Design File",
                      "Shipment Tracking",
                    ].map((heading) => (
                      <th key={heading} className="px-3 py-3 font-semibold">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="block space-y-3 md:table-row-group">
                  {filteredOrders.slice(0, 8).map((order) => (
                    <tr
                      key={order.id}
                      className="grid grid-cols-2 rounded-xl border border-[#eee] py-1 md:table-row md:rounded-none md:border-x-0 md:border-t-0"
                    >
                      <td
                        data-label="Order ID"
                        className={`${cell} font-semibold text-[#333]`}
                      >
                        #{order.id.slice(0, 8).toUpperCase()}
                      </td>
                      <td
                        data-label="Date"
                        className={`${cell} text-[#666] md:order-none`}
                      >
                        {dateLabel(order.created_at)}
                      </td>
                      <td
                        data-label="Customer"
                        className={`${cell} break-words`}
                      >
                        <div className="font-medium">
                          {order.customer?.fullName || "Customer"}
                        </div>
                        <div className="mt-1 break-all text-[10px] text-[#888]">
                          {order.customer?.email || order.customer?.phone || ""}
                        </div>
                      </td>
                      <td data-label="Product" className={cell}>
                        {order.item?.templateName || "Custom Notebook"}
                        <div className="mt-1 text-[10px] text-[#888]">
                          {order.item?.category === "nature"
                            ? "Nature"
                            : order.item?.category === "birthday"
                              ? "Birthday"
                              : "Classic"}
                          {" · "}
                          {order.item?.quantity || 1} item(s)
                        </div>
                      </td>
                      <td
                        data-label="Amount"
                        className={`${cell} font-semibold`}
                      >
                        {money(order.amount_paise, order.currency)}
                      </td>
                      <td data-label="Status" className={cell}>
                        <span
                          className={`inline-flex rounded-md px-2 py-1 text-[10px] font-semibold capitalize ${statusStyle(order.status)}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td
                        data-label="Order Actions"
                        className={`${cell} col-span-2`}
                      >
                        <AdminOrderStatus
                          orderId={order.id}
                          status={order.status}
                        />
                      </td>
                      <td
                        data-label="Design File"
                        className={`${cell} col-span-2`}
                      >
                        <AdminOrderDesignDownload order={order} />
                      </td>
                      <td
                        data-label="Shipment Tracking"
                        className={`${cell} col-span-2`}
                      >
                        <AdminTrackingEditor
                          orderId={order.id}
                          initialTrackingNumber={order.tracking_number}
                        />
                      </td>
                    </tr>
                  ))}
                  {filteredOrders.length === 0 && (
                    <tr className="block md:table-row">
                      <td
                        colSpan={9}
                        className="block px-3 py-10 text-center text-[#888] md:table-cell"
                      >
                        {search
                          ? "No matching orders found."
                          : "No orders have been recorded yet."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[10px] text-[#999]">
              Showing {Math.min(filteredOrders.length, 8)} of{" "}
              {filteredOrders.length} matching orders
            </p>
          </section>

          <section id="customers" className="mt-5 grid gap-4 lg:grid-cols-2">
            <article className="rounded-xl border border-[#eaeaea] bg-white p-5">
              <h2 className="font-bold">Quick Actions</h2>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Link
                  href="/products"
                  className="rounded-lg bg-[#fff0f0] px-4 py-3 text-sm font-semibold text-[#df151d] hover:bg-[#ffe4e4]"
                >
                  Browse Products <span className="float-right">›</span>
                </Link>
                <Link
                  href="/admin/coupons"
                  className="rounded-lg bg-[#fff9e9] px-4 py-3 text-sm font-semibold text-[#8a6314] hover:bg-[#fff2cd]"
                >
                  Manage Coupons <span className="float-right">›</span>
                </Link>
                <a
                  href="#recent-orders"
                  className="rounded-lg bg-[#f6f6f6] px-4 py-3 text-sm font-semibold hover:bg-[#eee]"
                >
                  View Orders <span className="float-right">›</span>
                </a>
                <Link
                  href="/"
                  className="rounded-lg bg-[#f6f6f6] px-4 py-3 text-sm font-semibold hover:bg-[#eee]"
                >
                  Open Storefront <span className="float-right">›</span>
                </Link>
                <Link
                  href="/customize-book"
                  className="rounded-lg bg-[#f6f6f6] px-4 py-3 text-sm font-semibold hover:bg-[#eee]"
                >
                  Customise Book Page <span className="float-right">›</span>
                </Link>
              </div>
            </article>
            <article className="rounded-xl border border-[#eaeaea] bg-white p-5">
              <h2 className="font-bold">Customer Snapshot</h2>
              <p className="mt-2 text-sm text-[#777]">
                Unique customers found in your recorded order history.
              </p>
              <p className="mt-5 text-3xl font-bold">
                {customerCount.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-[#888]">
                Customers identified by email or phone
              </p>
            </article>
          </section>

          <footer className="flex flex-wrap justify-between gap-2 py-7 text-[10px] text-[#999]">
            <span>
              © {new Date().getFullYear()} Dwarkadhish Paper Products
            </span>
            <span>Admin Dashboard</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
