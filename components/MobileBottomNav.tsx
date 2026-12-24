"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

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
              className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold transition-colors ${active ? "text-[#c9232b]" : "text-[#827b75] hover:text-[#c9232b]"}`}
              aria-current={active ? "page" : undefined}
            >
              <span
                className={`text-lg leading-none ${active ? "scale-110" : ""}`}
                aria-hidden="true"
              >
                {icon}
              </span>
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
