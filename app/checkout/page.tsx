"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import BookCoverSpread from "../../components/BookCoverSpread";
import type { PhotoFitMode } from "../../lib/templates";
import indiaLocations from "../../lib/india-states-districts.json";
import { PointerEvent as ReactPointerEvent, useRef } from "react";
import { clearFieldError, validateForm } from "../../lib/validation";

type RazorpayPaymentResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayPaymentResponse) => Promise<void>;
  modal: { ondismiss: () => void };
  theme: { color: string };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
      on: (
        event: "payment.failed",
        callback: (response: { error?: { description?: string } }) => void,
      ) => void;
    };
  }
}

type CheckoutItem = {
  category?: "classic" | "nature" | "birthday";
  templateName: string;
  coverColor: string;
  coverText: string;
  uploadedImage: string | null;
  pages: number;
  quantity: number;
  unitPrice: number;
  total: number;
  templateId?: string;
  backCoverText?: string;
  backCoverColor?: string;
  backUploadedImage?: string | null;
  frontZoom?: number;
  backZoom?: number;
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
  frontPhotoFit?: PhotoFitMode;
  backPhotoFit?: PhotoFitMode;
  frontPhotoPosition?: { x: number; y: number };
  backPhotoPosition?: { x: number; y: number };
};

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

function CheckoutBookFaceSpread({ item }: { item: CheckoutItem }) {
  return (
    <BookCoverSpread
      design={{
        ...item,
        backUploadedImage:
          item.category && item.category !== "classic"
            ? null
            : item.backUploadedImage,
      }}
      defaultFit="cover"
      ariaLabel="Customised notebook preview"
    />
  );
}

function Checkout3DBookPreview({ item }: { item: CheckoutItem }) {
  const [rx, setRx] = useState(-10);
  const [ry, setRy] = useState(-28);
  const [smooth, setSmooth] = useState(true);
  const [autoSpin, setAutoSpin] = useState(false);
  const [activePreset, setActivePreset] = useState<string>("angle");
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startRx: number;
    startRy: number;
  }>({ active: false, startX: 0, startY: 0, startRx: -10, startRy: -28 });

  useEffect(() => {
    if (!autoSpin) return;
    let rafId = 0;
    const tick = () => {
      setSmooth(false);
      setRy((prev) => (prev + 0.55) % 360);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoSpin]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    setAutoSpin(false);
    setSmooth(false);
    setActivePreset("");
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startRx: rx,
      startRy: ry,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setRy(dragRef.current.startRy + dx * 0.6);
    setRx(Math.max(-45, Math.min(45, dragRef.current.startRx - dy * 0.45)));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const setPreset = (id: string, nextRx: number, nextRy: number) => {
    setAutoSpin(false);
    setSmooth(true);
    setActivePreset(id);
    setRx(nextRx);
    setRy(nextRy);
  };

  return (
    <div className="rounded-xl border border-[#E9E3DD] bg-[radial-gradient(circle_at_50%_35%,#ffffff_0%,#f5f2ed_68%,#ebe4db_100%)] p-4 sm:p-5">
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative flex h-[340px] cursor-grab touch-none select-none items-center justify-center active:cursor-grabbing"
        style={{ perspective: "1400px" }}
      >
        {/* Floor Shadow */}
        <div
          className="pointer-events-none absolute bottom-5 h-6 w-56 rounded-full blur-sm"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(33,31,31,0.26) 0%, rgba(33,31,31,0) 72%)",
          }}
        />

        {/* 3D Book */}
        <div
          className="relative h-[300px] w-[213px]"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateX(${rx}deg) rotateY(${ry}deg)`,
            transition: smooth
              ? "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)"
              : "none",
          }}
        >
          {/* Front Cover */}
          <div
            className="absolute inset-0 overflow-hidden rounded-r-[4px] bg-white shadow-[inset_3px_0_8px_rgba(0,0,0,0.08),0_1px_4px_rgba(0,0,0,0.12)]"
            style={{ transform: "translateZ(7px)" }}
          >
            <div
              className="pointer-events-none absolute top-0 h-full"
              style={{ width: "206.51%", left: "-106.51%" }}
            >
              <CheckoutBookFaceSpread item={item} />
            </div>
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-2.5"
              style={{
                background:
                  "linear-gradient(to right, rgba(0,0,0,0.14), rgba(255,255,255,0.12) 45%, rgba(0,0,0,0))",
              }}
            />
          </div>

          {/* Back Cover */}
          <div
            className="absolute inset-0 overflow-hidden rounded-l-[4px] bg-white shadow-[inset_-3px_0_8px_rgba(0,0,0,0.08)]"
            style={{ transform: "rotateY(180deg) translateZ(7px)" }}
          >
            <div
              className="pointer-events-none absolute left-0 top-0 h-full"
              style={{ width: "206.51%" }}
            >
              <CheckoutBookFaceSpread item={item} />
            </div>
          </div>

          {/* Spine */}
          <div
            className="absolute top-0 h-[300px] w-[14px] overflow-hidden bg-white"
            style={{
              left: "103px",
              transform: "rotateY(-90deg) translateZ(110px)",
            }}
          >
            <div
              className="pointer-events-none absolute top-0 h-full"
              style={{ width: "440px", left: "-213px" }}
            >
              <CheckoutBookFaceSpread item={item} />
            </div>
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(to right, rgba(0,0,0,0.16), rgba(255,255,255,0.08) 50%, rgba(0,0,0,0.16))",
              }}
            />
          </div>

          {/* Right Paper Fore-edge */}
          <div
            className="absolute top-[3px] h-[294px] w-[12px] shadow-[inset_0_0_10px_rgba(0,0,0,0.08)]"
            style={{
              left: "96px",
              transform: "rotateY(90deg) translateZ(108px)",
              background:
                "repeating-linear-gradient(to right, #f8f4ec 0px, #f8f4ec 1px, #e6dfd3 1px, #e6dfd3 2px)",
            }}
          />

          {/* Top Paper Edge */}
          <div
            className="absolute left-[1px] h-[12px] w-[210px]"
            style={{
              top: "149px",
              transform: "rotateX(90deg) translateZ(153px)",
              background:
                "repeating-linear-gradient(to bottom, #f8f4ec 0px, #f8f4ec 1px, #e6dfd3 1px, #e6dfd3 2px)",
            }}
          />

          {/* Bottom Paper Edge */}
          <div
            className="absolute left-[1px] h-[12px] w-[210px]"
            style={{
              top: "139px",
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

      <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
        {[
          { id: "angle", label: "3D Angle", rx: -10, ry: -28 },
          { id: "front", label: "Front", rx: 0, ry: 0 },
          { id: "spine", label: "Spine", rx: 0, ry: 90 },
          { id: "back", label: "Back", rx: 0, ry: 180 },
        ].map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => setPreset(preset.id, preset.rx, preset.ry)}
            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
              activePreset === preset.id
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
            setActivePreset("");
            setAutoSpin((v) => !v);
          }}
          className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
            autoSpin
              ? "border-[#D71920] bg-[#FFF2F0] text-[#D71920]"
              : "border-[#E5DDD3] bg-white text-[#514B47] hover:border-[#D71920] hover:text-[#D71920]"
          }`}
        >
          {autoSpin ? "Stop Spin" : "Auto Spin"}
        </button>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const { getToken } = useAuth();
  const [item, setItem] = useState<CheckoutItem | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState<"3d" | "2d">("3d");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsError, setTermsError] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState("");
  const [successOrderId, setSuccessOrderId] = useState("");
  const [successPaymentId, setSuccessPaymentId] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [stateSearch, setStateSearch] = useState("");
  const [districtSearch, setDistrictSearch] = useState("");
  const [stateOpen, setStateOpen] = useState(false);
  const [districtOpen, setDistrictOpen] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem("dwarkadhish-checkout-item");
    if (!saved) return;

    try {
      // Session storage is only available after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setItem(JSON.parse(saved) as CheckoutItem);
    } catch {
      setItem(null);
    }
  }, []);

  useEffect(() => {
    if (!item) return;
    const selectedPages = item.pages;
    const selectedQuantity = item.quantity;
    fetch("/api/pricing", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { pagePrices?: Record<number, number> }) => {
        const unitPrice = data.pagePrices?.[selectedPages];
        if (typeof unitPrice !== "number") return;
        setItem((current) =>
          current &&
          current.pages === selectedPages &&
          current.quantity === selectedQuantity
            ? { ...current, unitPrice, total: unitPrice * selectedQuantity }
            : current,
        );
      })
      .catch(() =>
        setPaymentMessage(
          "Unable to refresh book pricing. Please reload checkout.",
        ),
      );
  }, [item?.pages, item?.quantity]);

  useEffect(() => {
    if (!successOrderId) return;
    const redirectTimer = window.setTimeout(() => {
      router.replace("/orders");
    }, 2800);
    return () => window.clearTimeout(redirectTimer);
  }, [successOrderId, router]);

  const handlePayment = async () => {
    if (!termsAccepted) {
      setTermsError(true);
      setPaymentMessage("");
      document.getElementById("checkout-terms-checkbox")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return;
    }
    if (!item) {
      setPaymentMessage(
        "Please customise a notebook before placing your order.",
      );
      return;
    }
    if (item.quantity < 10) {
      setPaymentMessage("The minimum order is 10 books.");
      return;
    }
    if (!selectedState || !selectedDistrict) {
      setPaymentMessage(
        "Please select a state and district from the search results.",
      );
      return;
    }

    const detailsForm = document.getElementById(
      "checkout-details",
    ) as HTMLFormElement | null;
    if (detailsForm) validateForm(detailsForm);
    if (!detailsForm || !detailsForm.reportValidity()) {
      setPaymentMessage(
        "Please complete all required contact and delivery details before placing your order.",
      );
      return;
    }

    setPaymentLoading(true);
    setPaymentMessage("");

    try {
      const checkoutForm = document.getElementById(
        "checkout-details",
      ) as HTMLFormElement;
      const customer = Object.fromEntries(new FormData(checkoutForm).entries());
      const orderItem = {
        category: item.category || "classic",
        templateName: item.templateName,
        templateId: item.templateId || "1",
        pages: item.pages,
        quantity: item.quantity,
        coverColor: item.coverColor,
        backCoverColor: item.backCoverColor || "#FFFFFF",
        uploadedImage: item.uploadedImage,
        backUploadedImage: item.backUploadedImage || null,
        coverText: item.coverText,
        backCoverText: item.backCoverText || "",
        frontTextColor: item.frontTextColor || "#FFFFFF",
        backTextColor: item.backTextColor || "#FFFFFF",
        frontBold: item.frontBold ?? true,
        backBold: item.backBold ?? true,
        frontItalic: item.frontItalic ?? false,
        backItalic: item.backItalic ?? false,
        frontTextPosition: item.frontTextPosition || { x: 75, y: 48 },
        backTextPosition: item.backTextPosition || { x: 23, y: 48 },
        frontTextSize: item.frontTextSize || 24,
        backTextSize: item.backTextSize || 24,
        frontZoom: item.frontZoom || 1,
        backZoom: item.backZoom || 1,
        frontPhotoFit: item.frontPhotoFit || "cover",
        backPhotoFit: item.backPhotoFit || "cover",
        frontPhotoPosition: item.frontPhotoPosition || { x: 50, y: 50 },
        backPhotoPosition: item.backPhotoPosition || { x: 50, y: 50 },
      };
      const checkoutFingerprint = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(
          JSON.stringify({
            customer,
            item: orderItem,
            couponCode: appliedCoupon,
          }),
        ),
      );
      const fingerprint = Array.from(
        new Uint8Array(checkoutFingerprint),
        (byte) => byte.toString(16).padStart(2, "0"),
      ).join("");
      const keyName = `dwp-checkout-key:${fingerprint}`;
      let idempotencyKey = sessionStorage.getItem(keyName);
      if (!idempotencyKey) {
        idempotencyKey = crypto.randomUUID();
        sessionStorage.setItem(keyName, idempotencyKey);
      }
      const orderResponse = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pages: item.pages,
          quantity: item.quantity,
          customer,
          item: orderItem,
          couponCode: appliedCoupon,
          idempotencyKey,
          termsAccepted,
        }),
      });
      const orderData = await orderResponse.json();

      if (!orderResponse.ok) {
        throw new Error(orderData.error || "Unable to create payment order.");
      }

      if (!window.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const existing = document.querySelector<HTMLScriptElement>(
            'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
          );
          if (existing) {
            existing.addEventListener("load", () => resolve(), { once: true });
            existing.addEventListener(
              "error",
              () => reject(new Error("Razorpay checkout failed to load.")),
              { once: true },
            );
            return;
          }
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve();
          script.onerror = () =>
            reject(new Error("Razorpay checkout failed to load."));
          document.body.appendChild(script);
        });
      }

      if (!window.Razorpay) {
        throw new Error(
          "Razorpay checkout is unavailable. Please refresh and try again.",
        );
      }

      const razorpay = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Dwarkadhish Paper Products",
        description: "Customised notebook order",
        order_id: orderData.orderId,
        handler: async (response) => {
          try {
            const sessionToken = await getToken({ skipCache: true });
            if (!sessionToken) {
              throw new Error(
                "Your payment is complete, but your login session could not be verified. Please sign in again and contact the store with your Razorpay payment ID.",
              );
            }
            const verifyResponse = await fetch("/api/razorpay/verify-payment", {
              method: "POST",
              credentials: "include",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${sessionToken}`,
              },
              body: JSON.stringify({
                ...response,
                customer,
                item: orderItem,
              }),
            });
            const verifyData = await verifyResponse.json();
            if (!verifyResponse.ok || !verifyData.verified) {
              throw new Error(
                verifyData.error || "Payment verification failed.",
              );
            }
            sessionStorage.removeItem("dwarkadhish-checkout-item");
            sessionStorage.removeItem(keyName);
            setPaymentMessage("");
            setSuccessOrderId(String(verifyData.orderId || orderData.orderId));
            setSuccessPaymentId(
              String(verifyData.paymentId || response.razorpay_payment_id),
            );
          } catch (error) {
            setPaymentMessage(
              error instanceof Error
                ? error.message
                : "Payment verification failed. Please contact the store.",
            );
          } finally {
            setPaymentLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPaymentLoading(false);
            setPaymentMessage(
              "Payment window closed. No successful payment was confirmed.",
            );
          },
        },
        theme: { color: "#D71920" },
      });

      razorpay.on("payment.failed", (response) => {
        setPaymentLoading(false);
        setPaymentMessage(
          response.error?.description || "Payment failed. Please try again.",
        );
      });
      razorpay.open();
    } catch (error) {
      setPaymentLoading(false);
      setPaymentMessage(
        error instanceof Error ? error.message : "Unable to start payment.",
      );
    }
  };

  const subtotal = item?.total ?? 0;
  const shipping = item ? 50 : 0;
  const finalAmount = subtotal - couponDiscount + shipping;
  const customiseHref = `/customize-book/${item?.category ?? "classic"}`;

  const applyCoupon = async () => {
    if (!item || !couponInput.trim()) return;
    setCouponMessage("");
    try {
      const response = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput,
          pages: item.pages,
          quantity: item.quantity,
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Coupon could not be applied.");
      setAppliedCoupon(data.code);
      setCouponDiscount(data.discountRupees);
      setCouponMessage("Coupon applied.");
    } catch (error) {
      setAppliedCoupon("");
      setCouponDiscount(0);
      setCouponMessage(
        error instanceof Error ? error.message : "Coupon could not be applied.",
      );
    }
  };

  return (
    <main className="min-h-screen bg-[#F8F6F2] font-[Arial,Helvetica,sans-serif] text-[#211F1F]">
      <header className="border-b border-[#E9E3DD] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-start px-4 py-3 sm:px-8 sm:py-4 lg:px-10">
          <Link
            href={customiseHref}
            className="inline-flex items-center gap-2 rounded-full border border-[#e5ded4] bg-white px-4 py-2.5 text-xs font-bold text-[#514c45] shadow-sm transition hover:border-[#d9252b] hover:text-[#d9252b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9252b] focus-visible:ring-offset-2"
          >
            <span aria-hidden="true">←</span>
            Back to customise
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 pb-20 pt-9 sm:px-8 lg:px-10">
        <div className="mb-8">
          <p className="text-xs text-[#8A817A]">
            Home / Customise Book / Checkout
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-[38px]">
            Checkout
          </h1>
          <p className="mt-2 text-sm text-[#77716E]">
            Complete your details and review your customised notebook. Minimum
            order: 10 books.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_390px]">
          <form
            id="checkout-details"
            className="space-y-6"
            onInput={clearFieldError}
          >
            <div className="rounded-2xl border border-[#E9E3DD] bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF0F0] text-sm font-bold text-[#D71920]">
                  01
                </span>
                <div>
                  <h2 className="text-base font-bold">Contact information</h2>
                  <p className="mt-1 text-xs text-[#8A817A]">
                    Your details for order communication
                  </p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-semibold text-[#514B47]">
                  Full name
                  <input
                    type="text"
                    required
                    minLength={2}
                    autoComplete="name"
                    name="fullName"
                    placeholder="Enter your full name"
                    className="mt-2 h-11 w-full rounded-lg border border-[#E9E3DD] px-3 text-sm font-normal outline-none focus:border-[#D71920]"
                  />
                </label>
                <label className="text-xs font-semibold text-[#514B47]">
                  Email address
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    name="email"
                    placeholder="you@example.com"
                    className="mt-2 h-11 w-full rounded-lg border border-[#E9E3DD] px-3 text-sm font-normal outline-none focus:border-[#D71920]"
                  />
                </label>
                <label className="text-xs font-semibold text-[#514B47] sm:col-span-2">
                  Phone number
                  <input
                    type="tel"
                    required
                    autoComplete="tel"
                    pattern="[+]?[0-9 ]{10,15}"
                    title="Enter a valid phone number."
                    name="phone"
                    placeholder="+91 00000 00000"
                    className="mt-2 h-11 w-full rounded-lg border border-[#E9E3DD] px-3 text-sm font-normal outline-none focus:border-[#D71920]"
                  />
                </label>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E9E3DD] bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF0F0] text-sm font-bold text-[#D71920]">
                  02
                </span>
                <div>
                  <h2 className="text-base font-bold">Delivery address</h2>
                  <p className="mt-1 text-xs text-[#8A817A]">
                    Where should we deliver your order?
                  </p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-semibold text-[#514B47] sm:col-span-2">
                  Address
                  <textarea
                    rows={3}
                    required
                    minLength={8}
                    autoComplete="street-address"
                    name="address"
                    placeholder="House no., street, area"
                    className="mt-2 w-full rounded-lg border border-[#E9E3DD] p-3 text-sm font-normal outline-none focus:border-[#D71920]"
                  />
                </label>
                <div className="relative text-xs font-semibold text-[#514B47]">
                  <label htmlFor="checkout-district-search">District</label>
                  <input
                    id="checkout-district-search"
                    type="search"
                    required
                    autoComplete="address-level2"
                    name="city"
                    role="combobox"
                    aria-expanded={districtOpen}
                    aria-controls="checkout-district-options"
                    value={districtSearch}
                    disabled={!selectedState}
                    onFocus={() => setDistrictOpen(true)}
                    onBlur={() =>
                      window.setTimeout(() => setDistrictOpen(false), 100)
                    }
                    onChange={(event) => {
                      setDistrictSearch(event.target.value);
                      setSelectedDistrict("");
                    }}
                    placeholder={
                      selectedState ? "Search district" : "Select a state first"
                    }
                    className="mt-2 h-11 w-full rounded-lg border border-[#E9E3DD] bg-white px-3 text-sm font-normal outline-none focus:border-[#D71920] disabled:bg-[#F5F2ED]"
                  />
                  {districtOpen && selectedState && (
                    <div
                      id="checkout-district-options"
                      role="listbox"
                      className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-[#E9E3DD] bg-white p-1 shadow-lg"
                    >
                      {indiaLocations
                        .find((location) => location.name === selectedState)
                        ?.districts.filter((district) =>
                          district.name
                            .toLowerCase()
                            .includes(districtSearch.trim().toLowerCase()),
                        )
                        .map((district) => (
                          <button
                            key={district.code}
                            type="button"
                            role="option"
                            aria-selected={selectedDistrict === district.name}
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => {
                              setSelectedDistrict(district.name);
                              setDistrictSearch(district.name);
                              setDistrictOpen(false);
                            }}
                            className="block w-full rounded-md px-3 py-2 text-left text-sm font-normal hover:bg-[#FFF0F0]"
                          >
                            {district.name}
                          </button>
                        ))}
                      {indiaLocations
                        .find((location) => location.name === selectedState)
                        ?.districts.every(
                          (district) =>
                            !district.name
                              .toLowerCase()
                              .includes(districtSearch.trim().toLowerCase()),
                        ) && (
                        <p className="px-3 py-2 text-sm font-normal text-[#77716E]">
                          No matching district found.
                        </p>
                      )}
                    </div>
                  )}
                </div>
                <div className="relative text-xs font-semibold text-[#514B47]">
                  <label htmlFor="checkout-state-search">State</label>
                  <input
                    id="checkout-state-search"
                    type="search"
                    required
                    autoComplete="address-level1"
                    name="state"
                    role="combobox"
                    aria-expanded={stateOpen}
                    aria-controls="checkout-state-options"
                    value={stateSearch}
                    onFocus={() => setStateOpen(true)}
                    onBlur={() =>
                      window.setTimeout(() => setStateOpen(false), 100)
                    }
                    onChange={(event) => {
                      setStateSearch(event.target.value);
                      setSelectedState("");
                      setSelectedDistrict("");
                      setDistrictSearch("");
                    }}
                    placeholder="Search state or union territory"
                    className="mt-2 h-11 w-full rounded-lg border border-[#E9E3DD] px-3 text-sm font-normal outline-none focus:border-[#D71920]"
                  />
                  {stateOpen && (
                    <div
                      id="checkout-state-options"
                      role="listbox"
                      className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-[#E9E3DD] bg-white p-1 shadow-lg"
                    >
                      {indiaLocations
                        .filter((location) =>
                          location.name
                            .toLowerCase()
                            .includes(stateSearch.trim().toLowerCase()),
                        )
                        .map((location) => (
                          <button
                            key={location.code}
                            type="button"
                            role="option"
                            aria-selected={selectedState === location.name}
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => {
                              setSelectedState(location.name);
                              setStateSearch(location.name);
                              setSelectedDistrict("");
                              setDistrictSearch("");
                              setStateOpen(false);
                            }}
                            className="block w-full rounded-md px-3 py-2 text-left text-sm font-normal hover:bg-[#FFF0F0]"
                          >
                            {location.name}
                          </button>
                        ))}
                      {indiaLocations.every(
                        (location) =>
                          !location.name
                            .toLowerCase()
                            .includes(stateSearch.trim().toLowerCase()),
                      ) && (
                        <p className="px-3 py-2 text-sm font-normal text-[#77716E]">
                          No matching state found.
                        </p>
                      )}
                    </div>
                  )}
                </div>
                <label className="text-xs font-semibold text-[#514B47]">
                  PIN code
                  <input
                    type="text"
                    required
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    minLength={6}
                    autoComplete="postal-code"
                    title="Enter a valid 6-digit PIN code."
                    name="pinCode"
                    placeholder="PIN code"
                    className="mt-2 h-11 w-full rounded-lg border border-[#E9E3DD] px-3 text-sm font-normal outline-none focus:border-[#D71920]"
                  />
                </label>
                <label className="text-xs font-semibold text-[#514B47]">
                  Country
                  <input
                    type="text"
                    value="India"
                    readOnly
                    name="country"
                    autoComplete="country-name"
                    className="mt-2 h-11 w-full cursor-not-allowed rounded-lg border border-[#E9E3DD] bg-[#F5F2ED] px-3 text-sm font-normal outline-none"
                  />
                </label>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E9E3DD] bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF0F0] text-sm font-bold text-[#D71920]">
                  03
                </span>
                <div>
                  <h2 className="text-base font-bold">Payment method</h2>
                  <p className="mt-1 text-xs text-[#8A817A]">
                    Secure online payment powered by Razorpay (Test Mode).
                  </p>
                </div>
              </div>
              <div className="rounded-xl border border-dashed border-[#D9CEC5] bg-[#FDFBF9] p-4 text-sm text-[#77716E]">
                <span className="font-semibold text-[#514B47]">
                  Pay securely with Razorpay
                </span>
                <p className="mt-1 text-xs leading-5">
                  Complete payment in the secure Razorpay checkout window. Test
                  Mode does not deduct real money.
                </p>
              </div>
            </div>
          </form>

          <aside className="rounded-2xl border border-[#E9E3DD] bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-6">
            <h2 className="text-lg font-bold">Order summary</h2>
            <p className="mt-1 text-xs text-[#8A817A]">
              Review your customised product
            </p>

            {item ? (
              <div className="mt-5 space-y-4 border-b border-[#F0ECE8] pb-5">
                <Checkout3DBookPreview item={item} />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold">Customised Notebook</h3>
                  <p className="mt-1 text-xs text-[#77716E]">
                    {item.templateName} cover
                  </p>
                  <p className="mt-1 text-xs text-[#77716E]">
                    {item.pages} pages · Single Line
                  </p>
                  <p className="mt-1 text-xs text-[#77716E]">
                    Quantity: {item.quantity}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(true)}
                    className="mt-3 inline-flex min-h-9 items-center justify-center rounded-lg border border-[#D71920] px-3 text-xs font-bold text-[#D71920] transition hover:bg-[#FFF5F5]"
                  >
                    View Book Preview
                  </button>
                  <p className="mt-3 text-sm font-bold">
                    {money(item.unitPrice)}{" "}
                    <span className="text-[10px] font-normal text-[#8A817A]">
                      / notebook
                    </span>
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-xl bg-[#F9F6F2] p-4 text-sm text-[#77716E]">
                No customisation details found.{" "}
                <Link
                  href="/customize-book"
                  className="font-semibold text-[#D71920] underline"
                >
                  Customise a notebook
                </Link>{" "}
                to continue.
              </div>
            )}

            <div className="mt-5 flex gap-2 border-b border-[#F0ECE8] pb-5">
              <input
                type="text"
                placeholder="COUPON CODE"
                aria-label="Coupon code"
                value={couponInput}
                onChange={(event) =>
                  setCouponInput(event.target.value.toUpperCase())
                }
                className="h-11 min-w-0 flex-1 rounded-lg border border-[#E9E3DD] px-3 text-xs outline-none placeholder:text-[#A69B92] focus:border-[#D71920]"
              />
              <button
                type="button"
                onClick={() => void applyCoupon()}
                className="h-11 rounded-lg border border-[#D71920] px-4 text-xs font-semibold text-[#D71920] transition hover:bg-[#FFF5F5]"
              >
                Apply
              </button>
            </div>
            {couponMessage && (
              <p role="status" className="mt-2 text-xs text-[#77716E]">
                {couponMessage}
              </p>
            )}

            <div className="space-y-3 border-b border-[#F0ECE8] py-5 text-xs">
              <div className="flex justify-between text-[#77716E]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#211F1F]">
                  {money(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#16803D]">
                <span>
                  {appliedCoupon
                    ? `Coupon (${appliedCoupon})`
                    : "Coupon Discount"}
                </span>
                <span className="font-semibold">−{money(couponDiscount)}</span>
              </div>
              <div className="flex justify-between text-[#77716E]">
                <span>Shipping</span>
                <span className="font-semibold text-[#211F1F]">
                  {money(shipping)}
                </span>
              </div>
              <div className="flex justify-between text-[#77716E]">
                <span>Taxes</span>
                <span className="font-semibold text-[#8A817A]">Included</span>
              </div>
            </div>

            <div className="flex items-center justify-between py-5">
              <span className="text-sm font-bold">Final Amount</span>
              <span className="text-2xl font-bold text-[#D71920]">
                {money(finalAmount)}
              </span>
            </div>

            <div className="mb-4 rounded-xl bg-[#F9F6F2] p-3 text-[10px] leading-5 text-[#6E6966]">
              🚚 Shipping charges are calculated from your store&apos;s delivery
              rules.
              <br />
              This sample uses a demo shipping rate.
            </div>

            <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="flex items-center gap-3 rounded-xl border border-[#E5EDE5] bg-[#F7FBF7] p-3">
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#E6F4E8] text-[#247A3B]"
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m5 12 4 4L19 6"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"
                    />
                  </svg>
                </span>
                <span className="min-w-0">
                  <strong className="block text-[11px] font-bold text-[#285B35]">
                    High Quality Assurance
                  </strong>
                  <span className="mt-0.5 block text-[10px] leading-4 text-[#657568]">
                    Quality checked before dispatch
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-[#F0E4D7] bg-[#FFFAF4] p-3">
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#F8EBDD] text-[#A66A2C]"
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m4.5 7.8 7.5 4.3 7.5-4.3M12 21v-8.9"
                    />
                  </svg>
                </span>
                <span className="min-w-0">
                  <strong className="block text-[11px] font-bold text-[#805225]">
                    Custom Made · Non-Returnable
                  </strong>
                  <span className="mt-0.5 block text-[10px] leading-4 text-[#806F5D]">
                    No return for change of mind
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-[#E1EAF4] bg-[#F6FAFF] p-3">
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#E5EFFA] text-[#28649A]"
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 3 20 6v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-3Z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 8v5m0 3h.01"
                    />
                  </svg>
                </span>
                <span className="min-w-0">
                  <strong className="block text-[11px] font-bold text-[#28577F]">
                    Defect / Damage Support
                  </strong>
                  <span className="mt-0.5 block text-[10px] leading-4 text-[#65788A]">
                    Eligible issues reviewed for remedy
                  </span>
                </span>
              </div>
            </div>
            <label
              className={`mb-4 flex cursor-pointer items-start gap-3 rounded-xl border ${termsError ? "border-[#D71920] bg-[#FFF2F2]" : "border-[#E9E3DD] bg-[#FDFBF9]"} p-3 text-xs leading-5 text-[#514B47]`}
            >
              <input
                id="checkout-terms-checkbox"
                type="checkbox"
                checked={termsAccepted}
                aria-invalid={termsError}
                aria-describedby={
                  termsError ? "checkout-terms-error" : undefined
                }
                onChange={(event) => {
                  setTermsAccepted(event.target.checked);
                  if (event.target.checked) setTermsError(false);
                }}
                className="mt-1 h-4 w-4 shrink-0 accent-[#D71920]"
                required
              />
              <span>
                I have read and agree to the{" "}
                <Link
                  href="/terms-and-conditions"
                  target="_blank"
                  className="font-bold text-[#D71920] underline"
                >
                  Terms &amp; Conditions
                </Link>{" "}
                and{" "}
                <Link
                  href="/return-refund-policy"
                  target="_blank"
                  className="font-bold text-[#D71920] underline"
                >
                  Return &amp; Refund Policy
                </Link>{" "}
                for customised notebook orders.
              </span>
            </label>
            {termsError && (
              <p
                id="checkout-terms-error"
                role="alert"
                className="-mt-2 mb-4 text-xs font-semibold text-[#D71920]"
              >
                Please tick this checkbox to agree to the Terms &amp; Conditions
                and Return &amp; Refund Policy before continuing to payment.
              </p>
            )}
            <button
              type="button"
              onClick={handlePayment}
              disabled={!item || paymentLoading}
              className="min-h-12 w-full rounded-lg bg-[#D71920] px-4 text-sm font-bold text-white transition hover:bg-[#B91620] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {paymentLoading
                ? "Processing..."
                : `Pay Now · ${money(finalAmount)}`}
            </button>
            {paymentMessage && (
              <p
                role="status"
                className="mt-3 rounded-lg bg-[#F9F6F2] p-3 text-xs leading-5 text-[#514B47]"
              >
                {paymentMessage}
              </p>
            )}
            <Link
              href="/customize-book"
              className="mt-4 block text-center text-xs font-semibold text-[#D71920] hover:underline"
            >
              ← Edit customisation
            </Link>
          </aside>
        </div>
      </div>

      {previewOpen && item && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Your customised notebook preview"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="relative w-full max-w-3xl rounded-2xl bg-white p-4 shadow-2xl sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Your book preview</h2>
                <p className="mt-1 text-xs text-[#77716E]">
                  {previewMode === "3d"
                    ? "Drag to rotate 360° in 3D"
                    : "Front and back cover · Open notebook view"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="inline-flex rounded-full border border-[#E9E3DD] bg-[#F5F2ED] p-1"
                  role="tablist"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewMode("3d")}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                      previewMode === "3d"
                        ? "bg-[#D71920] text-white shadow-sm"
                        : "text-[#6E6966]"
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
                        : "text-[#6E6966]"
                    }`}
                  >
                    Flat Spread
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="Close preview"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F2ED] text-xl"
                >
                  ×
                </button>
              </div>
            </div>

            {previewMode === "3d" ? (
              <Checkout3DBookPreview item={item} />
            ) : (
              <div className="mx-auto w-full overflow-hidden rounded-md bg-[#c9beb0] p-[6px] shadow-xl">
                <CheckoutBookFaceSpread item={item} />
              </div>
            )}

            <p className="mt-4 text-center text-[11px] leading-5 text-[#77716E]">
              This preview shows your selected template with uploaded front and
              back cover artwork.
            </p>
          </div>
        </div>
      )}

      {successOrderId && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-[#171313]/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-success-title"
        >
          <section className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white px-6 py-9 text-center shadow-2xl sm:px-9">
            <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-[#D71920] via-[#E7B84B] to-[#D71920]" />
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#EAF8EF]">
              <svg
                viewBox="0 0 52 52"
                className="h-12 w-12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M14 27.5 22 35l17-19"
                  stroke="#16803D"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.22em] text-[#B78B35]">
              Dwarkadhish Paper Products
            </p>
            <h2
              id="order-success-title"
              className="mt-2 text-2xl font-extrabold text-[#211F1F] sm:text-3xl"
            >
              Order Confirmed!
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#77716E]">
              Your payment has been verified successfully. Thank you for placing
              your order.
            </p>
            <div className="mt-6 rounded-2xl border border-[#E9E3DD] bg-[#FBF9F6] p-4 text-left">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8A817A]">
                Razorpay Order ID
              </p>
              <p className="mt-1 break-all text-xs font-bold text-[#211F1F]">
                {successOrderId}
              </p>
              <p className="mt-3 text-[10px] font-semibold uppercase tracking-wider text-[#8A817A]">
                Payment ID
              </p>
              <p className="mt-1 break-all text-xs font-bold text-[#211F1F]">
                {successPaymentId}
              </p>
            </div>
            <p className="mt-5 text-xs font-medium text-[#77716E]">
              Redirecting you to My Orders...
            </p>
            <button
              type="button"
              onClick={() => router.replace("/orders")}
              className="mt-4 min-h-12 w-full rounded-xl bg-[#D71920] px-5 text-sm font-bold text-white transition hover:bg-[#B91620]"
            >
              View My Orders
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
