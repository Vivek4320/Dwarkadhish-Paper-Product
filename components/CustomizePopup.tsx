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

const css = `
.dwp-toast{position:fixed;z-index:110;right:20px;bottom:20px;width:360px;box-sizing:border-box;display:flex;gap:14px;padding:16px;background:#fff;color:#211f1f;border:1px solid #eee5d8;border-left:4px solid #d71920;border-radius:16px;box-shadow:0 18px 45px rgba(33,31,31,.2);animation:dwp-in .5s cubic-bezier(.22,1,.36,1) both}
.dwp-thumb{position:relative;flex:none;width:64px;height:92px;border-radius:6px;overflow:hidden}
.dwp-body{flex:1;min-width:0}
.dwp-title{margin:0;padding:0 24px 0 0;font-size:15px;line-height:1.35;font-weight:800}
.dwp-text{margin:4px 0 0;font-size:12px;line-height:1.5;color:#77716e}
.dwp-toast .dwp-btn{display:inline-block;margin-top:10px;padding:9px 16px;border-radius:999px;background:#d71920;color:#fff;font-size:12px;font-weight:700;text-decoration:none}
.dwp-close{position:absolute;top:8px;right:8px;width:28px;height:28px;padding:0;border:0;border-radius:50%;background:#f5f2ed;font-size:18px;line-height:1;cursor:pointer}
@keyframes dwp-in{from{opacity:0;transform:translateX(110%)}to{opacity:1;transform:none}}
@media (max-width:1023px){.dwp-toast{left:12px;right:12px;width:auto;bottom:calc(84px + env(safe-area-inset-bottom,0px))}}
@media (prefers-reduced-motion:reduce){.dwp-toast{animation:none}}
`;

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

  if (!open || blocked) return null;

  return (
    <aside className="dwp-toast" aria-label="Customise notebook offer">
      <style>{css}</style>
      <div className="dwp-thumb">
        <Image
          src="/classic-krishna.png"
          alt=""
          fill
          sizes="64px"
          style={{ objectFit: "cover" }}
        />
      </div>
      <div className="dwp-body">
        <p className="dwp-title">Start your customised notebook</p>
        <p className="dwp-text">
          Add your photo and see a live preview. From just 10 books.
        </p>
        <Link
          href="/customize-book"
          className="dwp-btn"
          onClick={() => setOpen(false)}
        >
          Start designing →
        </Link>
      </div>
      <button
        type="button"
        className="dwp-close"
        aria-label="Close"
        onClick={() => setOpen(false)}
      >
        ×
      </button>
    </aside>
  );
}
