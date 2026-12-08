"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import CartLink from "./CartLink";
import { navItems } from "./site-data";

type SiteHeaderProps = {
  isSignedIn: boolean;
  showAnnouncement?: boolean;
};

export default function SiteHeader({
  isSignedIn,
  showAnnouncement = false,
}: SiteHeaderProps) {
  return (
    <>
      {showAnnouncement && (
        <div className="h-8 bg-[#211f1f] px-4 text-white">
          <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between gap-4 text-[10px] font-bold tracking-[0.035em] sm:text-[11px]">
            <span>CRAFTED FOR EVERY NOTE WORTH KEEPING</span>
            <span className="hidden text-[#d4a84a] sm:inline">
              STATIONERY MANUFACTURER&nbsp; · &nbsp;CUSTOM & BULK ORDERS
            </span>
          </div>
        </div>
      )}
      <header className="relative z-20 h-[88px] bg-white">
        <div className="mx-auto flex h-full max-w-[1340px] items-center justify-between px-4 sm:px-6">
          <Link
            className="flex h-full w-[105px] shrink-0 items-center"
            href="/"
            aria-label="Dwarkadhish Paper Products home"
          >
            <img
              src="/Logo.png"
              alt="Dwarkadhish Paper Products"
              className="h-[69px] w-[85px] object-contain"
            />
          </Link>
          <nav
            className="ml-auto hidden items-center gap-6 xl:mr-[118px] xl:flex"
            aria-label="Main navigation"
          >
            {navItems.map(([label, href]) => (
              <Link
                key={label}
                href={href}
                className="whitespace-nowrap text-sm font-semibold transition-colors hover:text-[#d9252b]"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-3 xl:ml-0">
            {isSignedIn && (
              <>
                <CartLink isSignedIn={isSignedIn} />
                <Link
                  href="/orders"
                  className="grid h-10 w-10 place-items-center rounded-lg text-[#211f1f] transition hover:bg-[#f7f3ee] hover:text-[#d9252b]"
                  aria-label="Order history"
                  title="My Orders"
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 3h12v18l-6-3-6 3z" />
                    <path d="M9 8h6M9 12h6" />
                  </svg>
                </Link>
              </>
            )}
            {isSignedIn ? (
              <div className="flex items-center" aria-label="Your account">
                <UserButton />
              </div>
            ) : (
              <Link
                className="inline-flex h-[46px] w-[138px] items-center justify-center rounded-[7px] bg-[#d9252b] text-sm font-bold text-white transition hover:-translate-y-px hover:bg-[#bd1e24] sm:w-[155px] sm:text-base"
                href="/sign-in"
              >
                Get Started <span className="ml-1">↗</span>
              </Link>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
