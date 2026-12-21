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
      <header className="relative z-20 h-[72px] bg-white sm:h-[88px]">
        <div className="mx-auto flex h-full max-w-[1340px] items-center justify-between px-3 sm:px-6">
          <Link
            className="absolute left-1/2 top-1/2 flex h-full w-[104px] -translate-x-1/2 -translate-y-1/2 items-center justify-center sm:static sm:w-[105px] sm:translate-x-0 sm:translate-y-0"
            href="/"
            aria-label="Dwarkadhish Paper Products home"
          >
            <img
              src="/Logo.png"
              alt="Dwarkadhish Paper Products"
              className="h-[84px] w-[84px] object-contain sm:h-[110px] sm:w-[110px]"
            />
          </Link>
          <nav
            className="ml-auto hidden items-center gap-3 lg:flex lg:mr-5 xl:mr-[118px] xl:gap-6"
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
          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 lg:ml-0 lg:gap-3">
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
                className="inline-flex h-[40px] w-[112px] items-center justify-center rounded-[7px] bg-[#d9252b] text-xs font-bold text-white transition hover:-translate-y-px hover:bg-[#bd1e24] sm:h-[46px] sm:w-[155px] sm:text-base"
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
