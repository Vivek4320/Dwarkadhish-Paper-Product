"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Dashboard", icon: "⌂" },
  { href: "/admin/orders", label: "Orders", icon: "▣" },
  { href: "/admin/customers", label: "Customers", icon: "♙" },
  { href: "/admin/coupons", label: "Coupons", icon: "%" },
  { href: "/", label: "Store", icon: "⬡" },
];

export default function AdminBottomNav() {
  const pathname = usePathname();

  return (
    <div className="lg:hidden">
      {/* Content navbar ni pachhal na chhupay e mate jagya */}
      <div
        style={{ height: "calc(68px + env(safe-area-inset-bottom, 0px))" }}
      />
      <nav
        aria-label="Admin navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-[#e5ded4] bg-white px-1 pt-2 shadow-[0_-5px_22px_rgba(33,31,31,.08)]"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
          paddingBottom: "max(7px, env(safe-area-inset-bottom, 0px))",
        }}
      >
        {items.map(({ href, label, icon }) => {
          const active =
            href === "/admin" || href === "/"
              ? pathname === href
              : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className="flex min-w-0 flex-col items-center gap-1 rounded-xl py-1.5 font-semibold transition active:scale-95"
              style={{
                color: active ? "#c9232b" : "#827b75",
                backgroundColor: active ? "#fdecec" : "transparent",
              }}
            >
              <span
                aria-hidden="true"
                className="leading-none"
                style={{ fontSize: 20 }}
              >
                {icon}
              </span>
              <small
                className="block max-w-full truncate leading-none"
                style={{ fontSize: 10 }}
              >
                {label}
              </small>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
