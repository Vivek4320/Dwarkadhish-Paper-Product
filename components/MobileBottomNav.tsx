"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const items = [
  { href: "/", label: "Home", icon: "⌂" },
  { href: "/products", label: "Products", icon: "▤" },
  { href: "/customize-book", label: "Customize", icon: "✎" },
  { href: "/about", label: "About", icon: "ⓘ" },
  { href: "/contact", label: "Contact", icon: "✉" },
];

const HIDDEN_PREFIXES = ["/admin", "/checkout", "/sign-in", "/sign-up"];

export default function MobileBottomNav() {
  const pathname = usePathname();

  // iPhone par tap animation mate
  useEffect(() => {
    const noop = () => { };
    document.addEventListener("touchstart", noop, { passive: true });
    return () => document.removeEventListener("touchstart", noop);
  }, []);

  if (HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix)))
    return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="h-[calc(64px+env(safe-area-inset-bottom))] lg:hidden"
      />
      <nav
        className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-[#e5ded4] bg-white px-1 pb-[max(7px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-5px_22px_rgba(33,31,31,.08)] lg:hidden"
        aria-label="Quick navigation"
      >
        {items.map(({ href, label, icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className="relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition active:scale-95"
              style={{
                color: active ? "#c9232b" : "#827b75",
                backgroundColor: active ? "#fdecec" : "transparent",
              }}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute -top-2 h-[3px] w-8 rounded-b-full bg-[#c9232b]"
                />
              )}
              <span
                aria-hidden="true"
                className="leading-none"
                style={{ fontSize: "20px", color: "inherit" }}
              >
                {icon}
              </span>
              <small
                className="block max-w-full truncate leading-none"
                style={{ fontSize: "11px", color: "inherit" }}
              >
                {label}
              </small>
              <span style={{ color: "inherit" }}>{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
