"use client";

import Link from "next/link";
import { SignIn, useAuth } from "@clerk/nextjs";
import { PointerEvent, useEffect, useRef, useState } from "react";
import BookCoverSpread from "../../components/BookCoverSpread";
import type { PhotoFitMode } from "../../lib/templates";

type OrderItem = {
  category?: "classic" | "nature" | "birthday";
  templateName?: string;
  templateId?: string;
  pages?: number;
  quantity?: number;
  coverColor?: string;
  backCoverColor?: string;
  uploadedImage?: string | null;
  backUploadedImage?: string | null;
  coverText?: string;
  backCoverText?: string;
  frontTextColor?: string;
  backTextColor?: string;
  frontBold?: boolean;
  backBold?: boolean;
  frontItalic?: boolean;
  backItalic?: boolean;
  frontTextPosition?: { x: number; y: number };
  backTextPosition?: { x: number; y: number };
  frontTextSize?: number;
  backTextSize?: number;
  frontZoom?: number;
  backZoom?: number;
  frontPhotoFit?: PhotoFitMode;
  backPhotoFit?: PhotoFitMode;
  frontPhotoPosition?: { x: number; y: number };
  backPhotoPosition?: { x: number; y: number };
};

type Order = {
  id: string;
  amount_paise: number;
  currency: string;
  customer: { fullName?: string };
  item: OrderItem;
  status: string;
  tracking_number?: string | null;
  created_at: string;
};

const money = (n: number, c: string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: c,
    maximumFractionDigits: 0,
  }).format(n / 100);

function BookPreview({ item }: { item: OrderItem }) {
  return (
    <BookCoverSpread
      design={item}
      defaultFit="cover"
      ariaLabel="Preview of your customised notebook"
      className="rounded-lg shadow-sm"
    />
  );
}

const VIEW_PRESETS = [
  { label: "3D Angle", rx: -10, ry: -28 },
  { label: "Front", rx: 0, ry: 0 },
  { label: "Spine", rx: 0, ry: 90 },
  { label: "Back", rx: 0, ry: 180 },
] as const;

function Book3DPreview({ item }: { item: OrderItem }) {
  const [rx, setRx] = useState(-10);
  const [ry, setRy] = useState(-28);
  const [smooth, setSmooth] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [autoSpin, setAutoSpin] = useState(false);
  const [activePreset, setActivePreset] = useState<string>("3D Angle");

  const dragRef = useRef<{
    startX: number;
    startY: number;
    origRx: number;
    origRy: number;
  } | null>(null);

  useEffect(() => {
    if (!autoSpin) return;
    let frameId = 0;
    const tick = () => {
      setRy((prev) => (prev + 0.55) % 360);
      frameId = window.requestAnimationFrame(tick);
    };
    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [autoSpin]);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    setAutoSpin(false);
    setSmooth(false);
    setActivePreset("");
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      origRx: rx,
      origRy: ry,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    const dx = event.clientX - dragRef.current.startX;
    const dy = event.clientY - dragRef.current.startY;
    setRy(dragRef.current.origRy + dx * 0.6);
    setRx(Math.max(-45, Math.min(45, dragRef.current.origRx - dy * 0.45)));
  }

  function handlePointerEnd() {
    dragRef.current = null;
    setDragging(false);
  }

  const paperGradient =
    "repeating-linear-gradient(to right, #f8f4ec 0px, #f8f4ec 1.5px, #e6dfd3 1.5px, #e6dfd3 2.5px)";
  const paperGradientVertical =
    "repeating-linear-gradient(to bottom, #f8f4ec 0px, #f8f4ec 1.5px, #e6dfd3 1.5px, #e6dfd3 2.5px)";

  return (
    <div className="rounded-xl border border-[#E9E3DD] bg-gradient-to-b from-[#FAF8F5] to-[#EFEAE2] p-4 sm:p-5">
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className={`relative flex h-[340px] w-full select-none items-center justify-center touch-none sm:h-[360px] ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{ perspective: "1400px" }}
      >
        {/* Ground shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-5 h-6 w-56 rounded-full blur-sm"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(33,31,31,0.26) 0%, rgba(33,31,31,0) 72%)",
          }}
        />

        {/* 3D Notebook Box (220 x 310 x 26) */}
        <div
          className="relative h-[310px] w-[220px]"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateX(${rx}deg) rotateY(${ry}deg)`,
            transition: smooth
              ? "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)"
              : "transform 0.08s ease-out",
          }}
        >
          {/* Front Cover (Right 48.423% of spread) */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-r-[4px] bg-white shadow-md"
            style={{ transform: "translateZ(7px)" }}
          >
            <div className="relative h-full w-full overflow-hidden">
              <div className="absolute right-0 top-0 h-full w-[206.51%]">
                <BookCoverSpread
                  design={item}
                  defaultFit="cover"
                  ariaLabel="3D Front cover"
                  className="h-full w-full"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-2.5"
                style={{
                  background:
                    "linear-gradient(to right, rgba(0,0,0,0.14), rgba(255,255,255,0.12) 45%, rgba(0,0,0,0) 100%)",
                }}
              />
            </div>
          </div>

          {/* Back Cover (Left 48.423% of spread) */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-l-[4px] bg-white shadow-md"
            style={{ transform: "rotateY(180deg) translateZ(7px)" }}
          >
            <div className="relative h-full w-full overflow-hidden">
              <div className="absolute left-0 top-0 h-full w-[206.51%]">
                <BookCoverSpread
                  design={item}
                  defaultFit="cover"
                  ariaLabel="3D Back cover"
                  className="h-full w-full"
                />
              </div>
            </div>
          </div>

          {/* Spine: template spread no vachcheno bhag */}
          <div
            className="pointer-events-none absolute top-0 h-[308px] w-[14px] overflow-hidden bg-white"
            style={{
              left: "102.5px",
              transform: "rotateY(-90deg) translateZ(110px)",
            }}
          >
            <div
              className="absolute top-0 h-full"
              style={{ width: "454px", left: "-220px" }}
            >
              <BookCoverSpread
                design={item}
                defaultFit="cover"
                ariaLabel="3D Spine"
                className="h-full w-full"
              />
            </div>
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to right, rgba(0,0,0,0.16), rgba(255,255,255,0.08) 50%, rgba(0,0,0,0.16))",
              }}
            />
          </div>

          {/* Right Paper Fore-edge */}
          <div
            className="absolute top-[3px] h-[305px] w-[12px] shadow-[inset_0_0_10px_rgba(0,0,0,0.08)]"
            style={{
              left: "102px",
              transform: "rotateY(90deg) translateZ(108px)",
              background:
                "repeating-linear-gradient(to right, #f8f4ec 0px, #f8f4ec 1px, #e6dfd3 1px, #e6dfd3 2px)",
            }}
          />

          {/* Top Paper Edge */}
          <div
            className="absolute left-[1px] h-[12px] w-[215px]"
            style={{
              top: "149px",
              transform: "rotateX(90deg) translateZ(153px)",
              background:
                "repeating-linear-gradient(to bottom, #f8f4ec 0px, #f8f4ec 1px, #e6dfd3 1px, #e6dfd3 2px)",
            }}
          />

          {/* Bottom Paper Edge */}
          <div
            className="absolute left-[1px] h-[12px] w-[215px]"
            style={{
              top: "149px",
              transform: "rotateX(-90deg) translateZ(153px)",
              background:
                "repeating-linear-gradient(to bottom, #f8f4ec 0px, #f8f4ec 1px, #e6dfd3 1px, #e6dfd3 2px)",
            }}
          />
        </div>
      </div>

      <p className="mt-1 text-center text-[11px] text-[#77716E]">
        Drag horizontally or vertically to inspect Front, Spine &amp; Back
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        {VIEW_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => {
              setAutoSpin(false);
              setSmooth(true);
              setRx(preset.rx);
              setRy(preset.ry);
              setActivePreset(preset.label);
            }}
            className={`rounded-lg border px-3 py-1.5 text-[11px] font-bold transition ${
              activePreset === preset.label
                ? "border-[#D71920] bg-[#FFF2F0] text-[#D71920]"
                : "border-[#E5DDD3] bg-white text-[#514B47] hover:border-[#D71920] hover:text-[#D71920]"
            }`}
          >
            {preset.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setSmooth(false);
            setActivePreset("");
            setAutoSpin((prev) => !prev);
          }}
          className={`rounded-lg border px-3 py-1.5 text-[11px] font-bold transition ${
            autoSpin
              ? "border-[#D71920] bg-[#D71920] text-white"
              : "border-[#E5DDD3] bg-white text-[#514B47] hover:border-[#D71920] hover:text-[#D71920]"
          }`}
        >
          {autoSpin ? "Stop Spin" : "Auto Spin"}
        </button>
      </div>
    </div>
  );
}

export default function OrdersPage() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [previewOrder, setPreviewOrder] = useState<Order | null>(null);
  const [previewMode, setPreviewMode] = useState<"3d" | "2d">("3d");
  const [copiedTrackingOrder, setCopiedTrackingOrder] = useState<string | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;

    async function loadOrders(showLoader = true) {
      if (!isLoaded) return;
      if (showLoader && !cancelled) setLoading(true);
      if (!isSignedIn) {
        setLoading(false);
        return;
      }

      try {
        // Prefer an explicit Clerk token, but also allow the same-origin
        // Clerk session cookie to authenticate the request when token retrieval
        // is temporarily unavailable in the browser.
        let token: string | null = null;
        try {
          token = await getToken({ skipCache: true });
        } catch (tokenError) {
          console.warn(
            "Could not retrieve a Clerk token; trying the session cookie.",
            tokenError,
          );
        }

        const response = await fetch("/api/orders", {
          cache: "no-store",
          credentials: "include",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Unable to load orders.");
        }
        if (!cancelled) setOrders(data.orders || []);
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load orders.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadOrders();
    // If the customer already has My Orders open while admin adds the
    // consignment number, refresh the order list automatically.
    const refreshInterval = window.setInterval(() => {
      if (document.visibilityState === "visible") void loadOrders(false);
    }, 60000);
    const refreshOnFocus = () => void loadOrders(false);
    window.addEventListener("focus", refreshOnFocus);
    return () => {
      cancelled = true;
      window.clearInterval(refreshInterval);
      window.removeEventListener("focus", refreshOnFocus);
    };
  }, [isLoaded, isSignedIn, getToken]);

  if (!isLoaded)
    return (
      <main className="mx-auto min-h-screen max-w-4xl px-4 py-12">
        Loading...
      </main>
    );

  if (!isSignedIn)
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F5F1] px-4 py-12">
        <section className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-lg">
          <h1 className="text-2xl font-bold">Login to view your orders</h1>
          <div className="mt-6 flex justify-center">
            <SignIn routing="hash" />
          </div>
        </section>
      </main>
    );

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-3 py-5 text-[#211F1F] sm:px-4 sm:py-10">
      <Link
        href="/"
        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#e5ded4] bg-white px-4 text-xs font-bold text-[#514c45] shadow-sm transition hover:border-[#D71920] hover:text-[#D71920]"
      >
        <span aria-hidden="true">←</span>
        Back to Home
      </Link>
      <h1 className="mt-4 text-2xl font-bold sm:text-3xl">My Orders</h1>

      {loading ? (
        <p className="mt-8 text-sm text-[#77716E]">Loading your orders...</p>
      ) : error ? (
        <p
          role="alert"
          className="mt-8 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      ) : orders.length === 0 ? (
        <section className="mt-6 rounded-xl border border-[#E9E3DD] bg-white p-8 text-center">
          <h2 className="text-lg font-bold">No orders yet</h2>
          <p className="mt-2 text-sm text-[#77716E]">
            Your successfully paid orders will appear here.
          </p>
          <Link
            href="/customize-book"
            className="mt-5 inline-block rounded-lg bg-[#D71920] px-5 py-3 text-xs font-bold text-white"
          >
            Customise a notebook
          </Link>
        </section>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((o) => (
            <article
              key={o.id}
              className="grid grid-cols-1 gap-4 rounded-xl border border-[#E9E3DD] bg-white p-3 shadow-sm sm:grid-cols-[190px_minmax(0,1fr)] sm:items-center sm:gap-5 sm:p-5"
            >
              <BookPreview item={o.item || {}} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-bold">Customised Notebook</h2>
                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold capitalize text-green-700">
                    {o.status}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#77716E]">
                  {new Date(o.created_at).toLocaleString("en-IN")}
                </p>
                <p className="mt-3 text-sm text-[#514B47]">
                  {o.item.category === "nature"
                    ? "Nature"
                    : o.item.category === "birthday"
                      ? "Birthday"
                      : "Classic"}{" "}
                  <span className="px-1">·</span> {o.item.pages} pages{" "}
                  <span className="px-1">·</span> Quantity: {o.item.quantity}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <span className="text-[#77716E]">
                    Customer: {o.customer?.fullName || "Customer"}
                  </span>
                  <strong className="shrink-0 text-base">
                    {money(o.amount_paise, o.currency)}
                  </strong>
                </div>
                {o.tracking_number && (
                  <div className="mt-4 rounded-xl border border-[#eadfce] bg-[#fffaf2] p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#806b4d]">
                      India Post Tracking Number
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <p className="break-all font-mono text-sm font-bold text-[#211F1F]">
                        {o.tracking_number}
                      </p>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(
                              o.tracking_number || "",
                            );
                            setCopiedTrackingOrder(o.id);
                            window.setTimeout(
                              () =>
                                setCopiedTrackingOrder((current) =>
                                  current === o.id ? null : current,
                                ),
                              2000,
                            );
                          } catch {
                            setError(
                              "Could not copy the tracking number. Please copy it manually.",
                            );
                          }
                        }}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#D71920] px-2.5 py-1.5 text-[10px] font-bold text-[#D71920] transition hover:bg-[#fff0f0]"
                        aria-label="Copy tracking number"
                      >
                        {copiedTrackingOrder === o.id
                          ? "Copied!"
                          : "Copy Tracking ID"}
                      </button>
                    </div>
                    <a
                      href={`https://www.indiapost.gov.in/track-result/article-number/${encodeURIComponent(o.tracking_number)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#D71920] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#B9151B]"
                    >
                      Track Your Order on India Post
                      <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewMode("3d");
                      setPreviewOrder(o);
                    }}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 sm:w-auto rounded-lg border border-[#D71920] px-4 py-2 text-xs font-bold text-[#D71920] transition hover:bg-[#D71920] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#D71920]/30"
                    aria-label={`Preview design for order ${o.id}`}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-4 w-4"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"
                      />
                      <circle cx="12" cy="12" r="2.5" />
                    </svg>
                    Preview Design (3D)
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {previewOrder && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-2 backdrop-blur-sm sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-preview-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPreviewOrder(null);
          }}
        >
          <section className="relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-3 shadow-2xl sm:p-7">
            <button
              type="button"
              onClick={() => setPreviewOrder(null)}
              className="absolute right-4 top-4 rounded-full p-2 text-[#514B47] transition hover:bg-[#F4F0EC]"
              aria-label="Close preview"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-5 w-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m6 6 12 12M18 6 6 18"
                />
              </svg>
            </button>

            <div className="flex flex-wrap items-center justify-between gap-3 pr-10">
              <div>
                <h2 id="order-preview-title" className="text-xl font-bold">
                  Your Notebook Design
                </h2>
                <p className="mt-1 text-xs text-[#77716E]">
                  Order #{previewOrder.id}
                </p>
              </div>
              <div className="flex rounded-full border border-[#E9E3DD] bg-[#F5F2ED] p-1">
                <button
                  type="button"
                  onClick={() => setPreviewMode("3d")}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    previewMode === "3d"
                      ? "bg-[#D71920] text-white shadow-sm"
                      : "text-[#6E6966] hover:text-[#211F1F]"
                  }`}
                >
                  3D Preview
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode("2d")}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    previewMode === "2d"
                      ? "bg-[#D71920] text-white shadow-sm"
                      : "text-[#6E6966] hover:text-[#211F1F]"
                  }`}
                >
                  Flat Spread
                </button>
              </div>
            </div>

            <div className="mt-5">
              {previewMode === "3d" ? (
                <Book3DPreview item={previewOrder.item || {}} />
              ) : (
                <BookPreview item={previewOrder.item || {}} />
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#F8F6F3] p-4 text-sm sm:grid-cols-4">
              <div>
                <span className="text-xs text-[#77716E]">Pages</span>
                <p className="mt-1 font-semibold">
                  {previewOrder.item.pages || "—"}
                </p>
              </div>
              <div>
                <span className="text-xs text-[#77716E]">Quantity</span>
                <p className="mt-1 font-semibold">
                  {previewOrder.item.quantity || "—"}
                </p>
              </div>
              <div>
                <span className="text-xs text-[#77716E]">Status</span>
                <p className="mt-1 font-semibold capitalize">
                  {previewOrder.status}
                </p>
              </div>
              <div>
                <span className="text-xs text-[#77716E]">Total</span>
                <p className="mt-1 font-semibold">
                  {money(previewOrder.amount_paise, previewOrder.currency)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPreviewOrder(null)}
              className="mt-5 w-full rounded-lg bg-[#D71920] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#B9151B]"
            >
              Close Preview
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
