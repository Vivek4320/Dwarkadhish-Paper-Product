"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const DELAY_MS = 12000;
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

const covers = [
  { src: "/nature-mountain.png", position: "left-[18%] top-7 -rotate-12" },
  { src: "/birthday-cover.png", position: "right-[18%] top-7 rotate-12" },
  {
    src: "/classic-krishna.png",
    position: "left-1/2 top-4 z-10 -translate-x-1/2",
  },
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
      className="fixed inset-0 z-[110] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4"
      style={{ animation: "dwp-fade .3s ease both" }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-popup-title"
      onClick={() => setOpen(false)}
    >
      <style>{`
        @keyframes dwp-fade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes dwp-up { from { opacity: 0; transform: translateY(40px) scale(.96) } to { opacity: 1; transform: none } }
        @media (prefers-reduced-motion: reduce) { .dwp-card { animation: none !important } }
      `}</style>

      <div
        className="dwp-card relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-white text-center text-[#211F1F] shadow-2xl sm:rounded-[28px]"
        style={{ animation: "dwp-up .45s cubic-bezier(.22,1,.36,1) both" }}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="absolute right-3 top-3 z-20 h-9 w-9 rounded-full bg-white/90 text-xl shadow"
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
