"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminBackButton() {
  const pathname = usePathname();
  if (pathname === "/admin") return null;

  return (
    <div className="hidden bg-[#f7f7f7] px-4 pt-4 sm:px-7 lg:block">
      <div className="mx-auto max-w-[1300px]">
        <Link
          href="/admin"
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#e5ded4] bg-white px-4 text-xs font-bold text-[#514c45] shadow-sm transition hover:border-[#d71920] hover:text-[#d71920] active:scale-95"
        >
          <span aria-hidden="true">←</span>
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
