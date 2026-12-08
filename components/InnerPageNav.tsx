"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import CartLink from "./CartLink";
import { navItems } from "./site-data";

const HIDDEN_EXACT = ["/"];
const HIDDEN_PREFIXES = ["/admin", "/checkout", "/sign-in", "/sign-up"];

export default function InnerPageNav() {
  const pathname = usePathname();
  const { isSignedIn } = useAuth();
  if (
    HIDDEN_EXACT.includes(pathname) ||
    HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  )
    return null;

  return (
    <nav
      className="relative z-20 hidden border-b border-[#e9e3dd] bg-white px-5 py-4 md:block lg:px-10"
      aria-label="Main navigation"
    >
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-8">
        <Link
          href="/"
          className="shrink-0 text-sm font-extrabold tracking-tight text-[#211f1f] transition hover:text-[#c9232b]"
        >
          Dwarkadhish Paper Products
        </Link>
        <div className="flex items-center gap-5">
          {navItems.map(([label, href]) => {
            const active = href === "/" ? false : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`whitespace-nowrap text-xs font-semibold transition-colors hover:text-[#c9232b] ${active ? "text-[#c9232b]" : "text-[#514b47]"}`}
                aria-current={active ? "page" : undefined}
              >
                {label}
              </Link>
            );
          })}
          {isSignedIn && (
            <Link
              className="text-xs font-semibold text-[#514b47] hover:text-[#c9232b]"
              href="/orders"
            >
              My Orders
            </Link>
          )}
          {isSignedIn && <CartLink isSignedIn={isSignedIn} />}
        </div>
      </div>
    </nav>
  );
}
