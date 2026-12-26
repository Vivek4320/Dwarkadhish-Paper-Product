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
  { src: "/classic-krishna.png", position: "left-1/2 top-4 z-10 -translate-x-1/2" },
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

        <div className="relative h-48 overflow-hidden bg-[linear-gradient(180deg,#FFF7CF_0%,#FFD34F_100%)]">
          {covers.map((cover) => (
            <div
              key={cover.src}
              className={`absolute h-36 w-24 drop-shadow-xl ${cover.position}`}
            >
              <Image src={cover.src} alt="" fill sizes="96px" className="rounded-md object-cover" />
            </div>
          ))}
        </div>

        <div className="px-6 pb-6 pt-5 sm:px-8">
          <p className="text-[10px] font-extrabold tracking-[0.22em] text-[#D71920]">
            MADE JUST FOR YOU
          </p>
          <h2 id="customize-popup-title" className="mt-2 text-2xl font-extrabold leading-tight">
            Design your own notebook
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#77716E]">
            Add your photo or name and see a live preview before you order.
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2 text-[11px] font-semibold text-[#514B47]">
            {["📷 Your photo", "👀 Live preview", "📦 From 10 books"].map((point) => (
              <span key={point} className="rounded-full bg-[#F5F2ED] px-3 py-1.5">
                {point}
              </span>
            ))}
          </div>

          <Link
            href="/customize-book"
            onClick={() => setOpen(false)}
            className="mt-5 flex min-h-12 items-center justify-center rounded-full bg-[#D71920] text-sm font-bold shadow-[0_10px_22px_-8px_rgba(215,25,32,0.7)] transition active:scale-95"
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
    </div>
  );
}