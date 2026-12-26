"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const DELAY_MS = 5000;
const STORAGE_KEY = "dwp-customize-popup-seen";
const HIDDEN_PREFIXES = [
  "/customize-book",
  "/checkout",
  "/cart",
  "/orders",
  "/admin",
  "/sign-in",
  "/sign-up",
];

export default function CustomizePopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const blocked = HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  useEffect(() => {
    if (blocked || sessionStorage.getItem(STORAGE_KEY)) return;
    const timer = window.setTimeout(() => {
      sessionStorage.setItem(STORAGE_KEY, "1");
      setOpen(true);
    }, DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [blocked]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open || blocked) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-popup-title"
      onClick={() => setOpen(false)}
    >
      <div
        className="relative w-full max-w-sm rounded-3xl bg-white p-6 text-center text-[#211F1F] shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="absolute right-3 top-3 h-9 w-9 rounded-full bg-[#F5F2ED] text-xl"
        >
          ×
        </button>
        <p aria-hidden="true" className="text-4xl">
          📒
        </p>
        <h2 id="customize-popup-title" className="mt-3 text-2xl font-bold">
          Start your customised notebook
        </h2>
        <p className="mt-2 text-sm leading-6 text-[#77716E]">
          Add your photo or name and see a live preview. Order from just 10
          books.
        </p>
        <Link
          href="/customize-book"
          onClick={() => setOpen(false)}
          className="mt-5 flex min-h-12 items-center justify-center rounded-full bg-[#D71920] px-6 text-sm font-bold"
          style={{ color: "#fff" }}
        >
          Start designing →
        </Link>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="mt-3 text-xs font-semibold text-[#8A817A] underline"
        >
          Maybe later
        </button>
      </div>
    </div>
  );
}
