"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | Notebook Manufacturer in Jamnagar | Dwarkadhish",
  description:
    "Dwarkadhish Paper Products prints and binds notebooks in Jamnagar, Gujarat.",
};

type StageKey = "paper" | "ruling" | "cover" | "binding";

interface ProductionStage {
  key: StageKey;
  number: string;
  badge: string;
  title: string;
  shortDesc: string;
  desc: string;
  image: string;
  alt: string;
  check: string;
}

const STAGES: ProductionStage[] = [
  {
    key: "paper",
    number: "01",
    badge: "STAGE 01 / 04",
    title: "Paper Selection",
    shortDesc:
      "High-bright, smooth GSM writing paper checked for uniform shade and opacity.",
    desc: "Every batch begins with high-brightness, acid-free writing paper reels tested for uniform GSM weight, smooth pen glide, and zero ink bleed-through.",
    image: "/About%20Image/step1.png",
    alt: "Stage 1 Paper Selection",
    check: "QC: Shade & opacity verified per reel",
  },
  {
    key: "ruling",
    number: "02",
    badge: "STAGE 02 / 04",
    title: "Precision Ruling & Cutting",
    shortDesc:
      "Crisp single-line ruling and margin alignment trimmed accurately to 21.5 × 29.5 cm.",
    desc: "Sheets are ruled with crisp single-line margins and trimmed on automated guillotines to an exact 21.5 × 29.5 cm King Size format.",
    image: "/About%20Image/step2.png",
    alt: "Stage 2 Precision Ruling and Cutting",
    check: "QC: ±0.5 mm trim & ruling alignment",
  },
  {
    key: "cover",
    number: "03",
    badge: "STAGE 03 / 04",
    title: "Cover Print & Lamination",
    shortDesc:
      "Custom photos, names, and themes printed on thick art board with protective lamination.",
    desc: "Your custom photo, name, and selected Classic, Nature, or Birthday artwork are printed in rich CMYK and sealed with protective lamination.",
    image: "/About%20Image/step3.png",
    alt: "Stage 3 Cover Print and Lamination",
    check: "QC: Scratch-resistant laminated finish",
  },
  {
    key: "binding",
    number: "04",
    badge: "STAGE 04 / 04",
    title: "Binding & Dispatch",
    shortDesc:
      "176-page centre-pin or sewn binding followed by corner finishing and safe carton dispatch.",
    desc: "176 pages are centre-pin or sewn-bound so every notebook opens flat, then shrink-wrapped in moisture-safe cartons for pan-India delivery.",
    image: "/About%20Image/step4.png",
    alt: "Stage 4 Binding and Dispatch",
    check: "QC: Flat-lay binding & carton seal",
  },
];

function StageIcon({
  stageKey,
  className = "h-5 w-5",
}: {
  stageKey: StageKey;
  className?: string;
}) {
  switch (stageKey) {
    case "paper":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      );
    case "ruling":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 6H3a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1z" />
          <path d="M6 6v4M10 6v3M14 6v4M18 6v3" />
        </svg>
      );
    case "cover":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      );
    case "binding":
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="m3.3 7 8.7 5 8.7-5" />
          <path d="M12 22V12" />
        </svg>
      );
  }
}

export default function AboutPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [founderExpanded, setFounderExpanded] = useState(false);
  const founderTriggerRef = useRef<HTMLButtonElement>(null);
  const founderCloseRef = useRef<HTMLButtonElement>(null);
  const currentStage = STAGES[activeIndex];

  useEffect(() => {
    if (!founderExpanded) return;

    const previousOverflow = document.body.style.overflow;
    const trigger = founderTriggerRef.current;
    document.body.style.overflow = "hidden";

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFounderExpanded(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    founderCloseRef.current?.focus();

    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [founderExpanded]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#211F1F] antialiased">
      <main id="about" className="flex-1">
        {/* Editorial Hero */}
        <section className="border-b border-[#E9E3DD] bg-[#F5F2ED]/60">
          <div className="mx-auto max-w-7xl px-6 py-12 md:px-12 md:py-16">
            <div className="mb-8 flex items-center">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full border border-[#E9E3DD] bg-white px-4 py-2 text-sm font-semibold text-[#211F1F] shadow-sm transition-colors hover:border-[#D71920] hover:text-[#D71920]"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="19" y1="12" x2="5" y2="12" />
                  <polyline points="12 19 5 12 12 5" />
                </svg>
                <span>Back to Home</span>
              </Link>
            </div>
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="flex flex-col items-start gap-5 lg:col-span-6">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#FFDAD6] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#211F1F]">
                  <span className="h-2 w-2 rounded-full bg-[#D71920]" />
                  ABOUT DWARKADHISH PAPER PRODUCTS
                </span>

                <h1 className="text-3xl font-extrabold tracking-tight text-[#211F1F] sm:text-4xl xl:text-5xl text-balance leading-[1.15]">
                  Quality Paper Conversion &amp; Custom Stationery Since Day One
                </h1>

                <p className="max-w-prose text-base leading-relaxed text-[#6E6966] sm:text-lg text-pretty">
                  Headquartered in Jamnagar, Gujarat, Dwarkadhish Paper Products
                  manufactures custom-printed notebooks, executive diaries,
                  office stationery, and corporate print essentials—built for
                  everyday reliability and a sharp finish.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href="/customize-book"
                    className="inline-flex items-center justify-center gap-2 rounded bg-[#D71920] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B01217] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D71920]"
                  >
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                    </svg>
                    <span>Start Your Book Design</span>
                  </Link>

                  <span className="inline-flex items-center gap-2 rounded-full border border-[#E9E3DD] bg-white px-4 py-2.5 font-mono text-xs font-medium text-[#6E6966]">
                    <svg
                      className="h-4 w-4 text-[#D71920]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                    Jamnagar · Pan-India Dispatch
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-2xl border border-[#E9E3DD] bg-white p-3 shadow-md">
                  <div className="relative overflow-hidden rounded-xl bg-[#F5F2ED]">
                    <span className="absolute left-4 top-4 z-10 rounded-full bg-[#211F1F] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-sm">
                      IN-HOUSE PLANT · JAMNAGAR
                    </span>
                    <img
                      src="/About Image/About Image 1.png"
                      alt="Dwarkadhish Paper Products notebooks and corporate stationery manufacturing suite"
                      className="aspect-[16/9] w-full object-cover"
                    />
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-[#211F1F] p-3 text-center text-white sm:p-4">
                    <div>
                      <p className="font-mono text-[11px] font-medium text-white tabular-nums sm:text-sm">
                        21.5 × 29.5 cm
                      </p>
                      <p className="mt-1 text-xs text-[#FFDAD6]">
                        Standard Size
                      </p>
                    </div>
                    <div className="border-x border-white/15 px-2">
                      <p className="font-mono text-[11px] font-medium text-white tabular-nums sm:text-sm">
                        176 Pages
                      </p>
                      <p className="mt-1 text-xs text-[#FFDAD6]">
                        High-Bright Paper
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[11px] font-medium text-white tabular-nums sm:text-sm">
                        10+ Books
                      </p>
                      <p className="mt-1 text-xs text-[#FFDAD6]">
                        Custom Minimum
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* High-Contrast Dark Metrics Band */}
        <section className="bg-[#211F1F] text-white">
          <div className="mx-auto flex max-w-3xl flex-wrap gap-x-4 gap-y-8 px-4 py-8 sm:px-6 sm:py-12 [&>div]:w-[calc(50%-0.5rem)]">
            <div className="flex flex-col gap-1 border-l-2 border-[#D71920] pl-4">
              <span className="text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                5+ Years
              </span>
              <span className="text-sm font-semibold text-[#FFDAD6]">
                Manufacturing Heritage
              </span>
              <span className="text-xs text-white/80">
                Based in Jamnagar, Gujarat
              </span>
            </div>
            <div className="flex flex-col gap-1 border-l-2 border-[#D71920] pl-4">
              <span className="text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                50,000+
              </span>
              <span className="text-sm font-semibold text-[#FFDAD6]">
                Monthly Capacity
              </span>
              <span className="text-xs text-white/80">
                Notebooks, diaries &amp; registers
              </span>
            </div>
            <div className="flex flex-col gap-1 border-l-2 border-[#D71920] pl-4">
              <span className="text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                176 Pages
              </span>
              <span className="text-sm font-semibold text-[#FFDAD6]">
                High-Bright Paper
              </span>
              <span className="text-xs text-white/80">
                Crisp single-line ruled sheets
              </span>
            </div>
            <div className="flex flex-col gap-1 border-l-2 border-[#D71920] pl-4">
              <span className="text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                10 Books
              </span>
              <span className="text-sm font-semibold text-[#FFDAD6]">
                Low Custom Minimum
              </span>
              <span className="text-xs text-white/80">
                Personalised gifts &amp; batches
              </span>
            </div>
          </div>
        </section>

        {/* Company Story, Mission & Vision */}
        <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-12 md:px-12 md:py-16">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            <div className="flex flex-col gap-5 lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
                WHO WE ARE
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-[#211F1F] text-balance">
                In-House Paper Conversion, Printing &amp; Binding Under One Roof
              </h2>
              <p className="text-sm leading-relaxed text-[#6E6966] sm:text-base text-pretty">
                Dwarkadhish Paper Products started in Jamnagar with a clear
                focus: producing clean, durable writing notebooks that feel
                great to write on and hold up to daily use. Over the years, our
                unit has expanded into full-range commercial stationery and
                custom-printed notebooks.
              </p>
              <p className="text-sm leading-relaxed text-[#6E6966] sm:text-base text-pretty">
                From sourcing high-brightness, acid-free paper reels to
                precision ruling, full-colour cover printing, protective
                lamination, and sturdy binding—every stage happens inside our
                Jamnagar facility under strict quality checks.
              </p>

              {/* Editorial Mission & Vision Split */}
              <div className="mt-4 grid grid-cols-1 gap-6 border-t border-[#E9E3DD] pt-6 sm:grid-cols-2">
                <div className="border-l-4 border-[#D71920] pl-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
                    OUR MISSION
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#211F1F] text-pretty">
                    Deliver consistent paper quality, sharp custom cover
                    printing, and dependable turnaround for both 10-book
                    personal orders and bulk supply.
                  </p>
                </div>
                <div className="border-l-4 border-[#E9E3DD] pl-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6E6966]">
                    OUR VISION
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#6E6966] text-pretty">
                    Make personalised, factory-direct stationery effortless to
                    design online and trusted across homes, schools, and offices
                    in India.
                  </p>
                </div>
              </div>
            </div>

            {/* Unified Craft & Visual Showcase Panel */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#E9E3DD] bg-white shadow-md">
                <div className="relative overflow-hidden bg-[#F5F2ED]">
                  <img
                    src="/About Image/About Image 2.png"
                    alt="Dwarkadhish Paper Products notebook covers and paper quality"
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-[#211F1F]/90 px-5 py-3 text-white">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#FFDAD6]">
                      CRAFTED IN JAMNAGAR · QUALITY PILLARS
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-[#E9E3DD] px-6">
                  <div className="flex items-start gap-4 py-5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFDAD6] text-[#D71920]">
                      <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[#211F1F]">
                        High-Brightness Paper &amp; Crisp Ruling
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#6E6966] text-pretty">
                        Smooth, acid-free writing sheets paired with clean
                        margin and single-line ruling so ink glides smoothly
                        without bleed-through.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 py-5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFDAD6] text-[#D71920]">
                      <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <path d="M3 9h18M9 21V9" />
                      </svg>
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[#211F1F]">
                        In-House Cover Printing &amp; Lamination
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#6E6966] text-pretty">
                        High-resolution CMYK cover printing with protective
                        gloss or matte lamination—whether for Classic, Nature,
                        Birthday, or custom designs.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 py-5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFDAD6] text-[#D71920]">
                      <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="1" y="3" width="15" height="13" />
                        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                        <circle cx="5.5" cy="18.5" r="2.5" />
                        <circle cx="18.5" cy="18.5" r="2.5" />
                      </svg>
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[#211F1F]">
                        Moisture-Safe Packing &amp; Pan-India Dispatch
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#6E6966] text-pretty">
                        Every order is shrink-wrapped, packed in sturdy
                        corrugated cartons, and dispatched from Jamnagar with
                        live order tracking.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Founder & CEO */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 md:px-12">
          <div className="grid grid-cols-1 items-center gap-8 overflow-hidden rounded-2xl border border-[#E9E3DD] bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-4">
              <div className="overflow-hidden rounded-xl bg-[#F5F2ED]">
                <img
                  src="/About%20Image/CEO.png"
                  alt="Founder and CEO of Dwarkadhish Paper Products"
                  className="aspect-[4/5] w-full object-cover object-top"
                />
              </div>
              <p className="mt-3 text-center text-xs font-semibold uppercase tracking-wider text-[#6E6966]">
                N.N.Gojiya (Retd.Army)
              </p>
            </div>
            <div className="lg:col-span-8">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
                LEADERSHIP &amp; LEGACY
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#211F1F] sm:text-4xl">
                Meet Our Founder
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-[#6E6966] sm:text-base">
                Mr. N. N. Gojiya served the nation for 17 years in the Indian
                Army before retiring in 2020. Guided by the discipline,
                dedication, integrity and commitment developed during his
                service, he began a new journey as an entrepreneur and founded
                Dwarkadhish Paper Products in Jamnagar, Gujarat.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#6E6966] sm:text-base">
                Today, he leads the company with a focus on quality stationery,
                notebooks and customized paper products for educational
                institutions, government departments, corporate organizations,
                wholesalers and businesses.
              </p>
              <div className="mt-5">
                <button
                  ref={founderTriggerRef}
                  type="button"
                  aria-expanded={founderExpanded}
                  aria-controls="founder-full-story"
                  onClick={() => setFounderExpanded((expanded) => !expanded)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#D71920] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B01217] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D71920]"
                >
                  {founderExpanded ? "Read Less" : "Read Full Story"}
                  <svg
                    className={`h-4 w-4 transition-transform ${founderExpanded ? "rotate-180" : ""}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
              </div>
              {founderExpanded && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6">
                  <button
                    type="button"
                    aria-label="Close founder story"
                    onClick={() => setFounderExpanded(false)}
                    className="absolute inset-0 bg-[#171412]/65 backdrop-blur-sm"
                  />
                  <div
                    id="founder-full-story"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="founder-story-title"
                    className="relative z-10 flex max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#E9E3DD] bg-[#FFFEFC] shadow-2xl sm:max-h-[calc(100dvh-3rem)]"
                  >
                    <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#E9E3DD] bg-[#FFFEFC] px-5 py-4 sm:px-8 sm:py-5">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D71920]">
                          Leadership &amp; Legacy
                        </p>
                        <h3
                          id="founder-story-title"
                          className="mt-1 text-lg font-bold text-[#211F1F] sm:text-xl"
                        >
                          Founder&apos;s Full Story
                        </h3>
                      </div>
                      <button
                        ref={founderCloseRef}
                        type="button"
                        aria-label="Close"
                        onClick={() => setFounderExpanded(false)}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E9E3DD] text-xl text-[#514B47] transition-colors hover:bg-[#F5F2ED] hover:text-[#D71920]"
                      >
                        ×
                      </button>
                    </div>
                    <div className="overflow-y-auto overscroll-contain px-5 py-5 sm:px-8 sm:py-6">
                      <div className="space-y-6">
                        <div>
                          <h3 className="text-sm font-bold uppercase tracking-wider text-[#D71920]">
                            Our Story
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#6E6966] sm:text-base">
                            Established in 2020 by Mr. N. N. Gojiya, Dwarkadhish
                            Paper Products was founded with a vision to
                            manufacture high-quality paper products and provide
                            reliable printing solutions to customers across
                            India.
                          </p>
                        </div>
                        <div>
                          <h3 className="text-sm font-bold uppercase tracking-wider text-[#D71920]">
                            Manufacturing Expertise
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#6E6966] sm:text-base">
                            Our range includes school and college notebooks,
                            exercise books, long books, school and corporate
                            diaries, office registers, record books, examination
                            answer books, drawing and practical books, bill and
                            receipt books, writing pads, letterheads, paper
                            bags, packaging boxes and customized printing
                            products.
                          </p>
                        </div>
                        <div>
                          <h3 className="text-sm font-bold uppercase tracking-wider text-[#D71920]">
                            Our Strengths
                          </h3>
                          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                            {[
                              [
                                "Quality Manufacturing",
                                "We focus on quality raw materials, accurate printing, strong binding and professional finishing.",
                              ],
                              [
                                "Customized Solutions",
                                "Products can be tailored to customer requirements, including paper GSM, sizes, page counts, ruling patterns, designs and branding.",
                              ],
                              [
                                "Production Infrastructure",
                                "Our setup combines printing machinery, skilled manpower and systematic production processes.",
                              ],
                              [
                                "Institutional & Bulk Orders",
                                "We serve schools, colleges, government departments, corporate organizations, distributors and wholesale buyers.",
                              ],
                              [
                                "Customer Commitment",
                                "Customer satisfaction, transparency and timely delivery remain central to our work.",
                              ],
                            ].map(([title, description]) => (
                              <li
                                key={title}
                                className="rounded-xl bg-[#F8F5F1] p-4"
                              >
                                <h4 className="text-sm font-semibold text-[#211F1F]">
                                  {title}
                                </h4>
                                <p className="mt-1 text-sm leading-relaxed text-[#6E6966]">
                                  {description}
                                </p>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="grid gap-5 sm:grid-cols-2">
                          <div className="rounded-xl border border-[#E9E3DD] p-4">
                            <h3 className="text-sm font-bold uppercase tracking-wider text-[#D71920]">
                              Our Vision
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-[#6E6966]">
                              To establish Dwarkadhish Paper Products as a
                              trusted and recognized name in India&apos;s
                              notebook manufacturing and paper products industry
                              through quality, innovation and continuous
                              improvement.
                            </p>
                          </div>
                          <div className="rounded-xl border border-[#E9E3DD] p-4">
                            <h3 className="text-sm font-bold uppercase tracking-wider text-[#D71920]">
                              Our Mission
                            </h3>
                            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-[#6E6966]">
                              <li>
                                Manufacture quality products at competitive
                                prices.
                              </li>
                              <li>Maintain consistency and reliability.</li>
                              <li>Adopt modern manufacturing technologies.</li>
                              <li>Build long-term customer relationships.</li>
                              <li>
                                Contribute to India&apos;s manufacturing sector.
                              </li>
                            </ul>
                          </div>
                        </div>
                        <div>
                          <h3 className="text-sm font-bold uppercase tracking-wider text-[#D71920]">
                            Why Choose Us?
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#6E6966] sm:text-base">
                            We do more than manufacture paper products: we
                            create products that support education, business and
                            everyday operations. From school notebooks to
                            corporate diaries and customized printing solutions,
                            our commitment is to deliver value with every
                            product.
                          </p>
                        </div>
                        <div className="rounded-xl bg-[#211F1F] p-5 text-white">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#FFDAD6]">
                            Founder &amp; Proprietor
                          </p>
                          <p className="mt-2 text-lg font-bold">
                            MR. N. N. GOJIYA
                          </p>
                          <p className="mt-1 text-sm text-white/80">
                            17 years of service in the Indian Army ·
                            Entrepreneur since 2020
                          </p>
                          <p className="mt-4 text-xs font-semibold tracking-[0.12em] text-[#FFDAD6]">
                            GIVE MORE THAN EXPECTED.
                          </p>
                          <p className="mt-2 text-[11px] tracking-wide text-white/70">
                            QUALITY · TRUST · COMMITMENT · EXCELLENCE · PROUDLY
                            MADE IN INDIA
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <span className="rounded-full bg-[#FFDAD6] px-3 py-2 text-xs font-semibold text-[#8D171B]">
                            Discipline
                          </span>
                          <span className="rounded-full bg-[#F5F2ED] px-3 py-2 text-xs font-semibold text-[#514B47]">
                            Leadership
                          </span>
                          <span className="rounded-full bg-[#F5F2ED] px-3 py-2 text-xs font-semibold text-[#514B47]">
                            Commitment
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Our People */}
        <section className="border-y border-[#E9E3DD] bg-[#F5F2ED] py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-12">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
                THE PEOPLE BEHIND OUR PRODUCTS
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#211F1F] sm:text-4xl">
                15 Women. One Dedicated Team.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#6E6966] sm:text-base">
                Our people are at the heart of every product we make. We are
                proud to have 15 women working across our operations, bringing
                care, skill and dedication to the work they do.
              </p>
            </div>
            <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#E9E3DD] bg-white p-5">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFDAD6] text-lg text-[#D71920]"
                  aria-hidden="true"
                >
                  ✦
                </span>
                <h3 className="mt-4 text-base font-semibold text-[#211F1F]">
                  Care in Every Detail
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6E6966]">
                  Their attention and steady work help us maintain consistency
                  throughout our production process.
                </p>
              </div>
              <div className="rounded-xl border border-[#E9E3DD] bg-white p-5">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFDAD6] text-lg text-[#D71920]"
                  aria-hidden="true"
                >
                  ◎
                </span>
                <h3 className="mt-4 text-base font-semibold text-[#211F1F]">
                  Teamwork That Matters
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6E6966]">
                  From preparation and finishing to checking and packing, every
                  contribution helps the team move forward.
                </p>
              </div>
              <div className="rounded-xl border border-[#E9E3DD] bg-white p-5">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFDAD6] text-lg text-[#D71920]"
                  aria-hidden="true"
                >
                  ↗
                </span>
                <h3 className="mt-4 text-base font-semibold text-[#211F1F]">
                  Opportunities to Grow
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6E6966]">
                  We value an inclusive workplace where women can contribute,
                  build experience and grow with the company.
                </p>
              </div>
            </div>
            <p className="mt-7 text-center text-sm font-semibold text-[#514B47]">
              They are an essential part of the Dwarkadhish Paper Products
              family.
            </p>
          </div>
        </section>

        {/* Our Journey Since 2020 */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 md:px-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
                OUR STORY
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#211F1F]">
                Growing Since 2020
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#6E6966]">
                What began as a vision in Jamnagar continues to grow through the
                dedication of our team and the trust of our customers.
              </p>
            </div>
            <div className="space-y-5 md:col-span-8">
              <div className="flex gap-4 rounded-xl border border-[#E9E3DD] bg-white p-5">
                <span className="font-mono text-xl font-bold text-[#D71920]">
                  2020
                </span>
                <div>
                  <h3 className="font-semibold text-[#211F1F]">
                    The Beginning
                  </h3>
                  <p className="mt-1 text-sm text-[#6E6966]">
                    Dwarkadhish Paper Products was established with a commitment
                    to quality paper products.
                  </p>
                </div>
              </div>
              <div className="flex gap-4 rounded-xl border border-[#E9E3DD] bg-white p-5">
                <span className="font-mono text-xl font-bold text-[#D71920]">
                  Today
                </span>
                <div>
                  <h3 className="font-semibold text-[#211F1F]">
                    Moving Forward Together
                  </h3>
                  <p className="mt-1 text-sm text-[#6E6966]">
                    Our team continues to strengthen production, serve customers
                    and create opportunities together.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Production Process Showcase */}
        <section className="border-y border-[#E9E3DD] bg-[#F5F2ED] py-10 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-12">
            <div className="mb-10 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
                  HOW WE MAKE EVERY NOTEBOOK
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#211F1F] text-balance">
                  From Raw Paper Reel to Finished Custom Book
                </h2>
              </div>
              <p className="max-w-sm text-sm text-[#6E6966] text-balance">
                Select a stage to inspect how each notebook is crafted in
                Jamnagar.
              </p>
            </div>

            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
              {/* Left: Dark Stage Spotlight Card */}
              <div className="hidden flex-col justify-between rounded-2xl bg-[#211F1F] p-8 text-white shadow-md lg:col-span-5 lg:flex">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#D71920] px-3.5 py-1 font-mono text-xs font-medium text-white">
                      {currentStage.badge}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#FFDAD6]">
                      <StageIcon
                        stageKey={currentStage.key}
                        className="h-5 w-5"
                      />
                    </span>
                  </div>

                  <h3 className="mt-5 text-2xl font-bold text-white">
                    {currentStage.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/85 text-pretty">
                    {currentStage.desc}
                  </p>

                  <div className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-black/20">
                    <img
                      src={currentStage.image}
                      alt={currentStage.alt}
                      className="aspect-[16/9] w-full object-cover"
                    />
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3">
                  <svg
                    className="h-5 w-5 shrink-0 text-[#FFDAD6]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  <p className="font-mono text-xs text-[#FFDAD6]">
                    {currentStage.check}
                  </p>
                </div>
              </div>

              {/* Right: 4 Interactive Stage Selector Rows */}
              <div className="flex flex-col justify-between gap-3 lg:col-span-7">
                {STAGES.map((stage, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <div key={stage.key} className="scroll-mt-4">
                      <button
                        type="button"
                        aria-expanded={isActive}
                        onClick={(event) => {
                          const row = event.currentTarget.parentElement;
                          setActiveIndex(idx);
                          if (window.innerWidth < 1024) {
                            window.setTimeout(
                              () =>
                                row?.scrollIntoView({
                                  behavior: "smooth",
                                  block: "start",
                                }),
                              50,
                            );
                          }
                        }}
                        className={`flex w-full items-start gap-3 rounded-xl border border-[#E9E3DD] p-4 text-left transition-all sm:gap-4 sm:p-5 ${
                          isActive
                            ? "border-l-4 border-l-[#D71920] bg-white shadow-sm"
                            : "bg-white/70 hover:bg-white"
                        }`}
                      >
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold ${
                            isActive
                              ? "bg-[#D71920] text-white"
                              : "bg-[#FFDAD6] text-[#D71920]"
                          }`}
                        >
                          {stage.number}
                        </span>
                        <span className="block flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className="text-base font-semibold text-[#211F1F]">
                              {stage.title}
                            </span>
                            <StageIcon
                              stageKey={stage.key}
                              className={`h-5 w-5 shrink-0 ${isActive ? "text-[#D71920]" : "text-[#6E6966]"}`}
                            />
                          </span>
                          <span className="mt-1 hidden text-sm text-[#6E6966] sm:block">
                            {stage.shortDesc}
                          </span>
                        </span>
                      </button>

                      {/* Mobile ane tablet: step ni niche photo */}
                      {isActive && (
                        <div className="mt-2 rounded-xl bg-[#211F1F] p-3 text-white lg:hidden">
                          <img
                            src={stage.image}
                            alt={stage.alt}
                            className="aspect-[16/9] w-full rounded-lg object-cover"
                          />
                          <p className="mt-3 text-sm leading-relaxed text-white/85">
                            {stage.desc}
                          </p>
                          <p className="mt-2 font-mono text-xs text-[#FFDAD6]">
                            {stage.check}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Technical Specifications */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 md:px-12">
          <div className="rounded-2xl border border-[#E9E3DD] bg-white p-6 shadow-sm md:p-10">
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
                  NOTEBOOK SPECIFICATIONS
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#211F1F] text-balance">
                  Standard Build &amp; Print Details
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#6E6966] text-pretty">
                  Every custom notebook is built to uniform King Size dimensions
                  with high-bright ruled sheets and laminated cover protection.
                </p>
              </div>

              <dl className="space-y-2 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F5F2ED]/60 px-4 py-3">
                  <dt className="text-sm font-semibold text-[#6E6966]">
                    Notebook Size
                  </dt>
                  <dd className="font-mono text-sm font-medium text-[#211F1F] tabular-nums">
                    21.5 × 29.5 cm (King Size)
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg px-4 py-3">
                  <dt className="text-sm font-semibold text-[#6E6966]">
                    Page Count
                  </dt>
                  <dd className="font-mono text-sm font-medium text-[#211F1F] tabular-nums">
                    176 Pages
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F5F2ED]/60 px-4 py-3">
                  <dt className="text-sm font-semibold text-[#6E6966]">
                    Inner Ruling
                  </dt>
                  <dd className="text-sm text-[#211F1F]">
                    Single Line with Crisp Margin
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg px-4 py-3">
                  <dt className="text-sm font-semibold text-[#6E6966]">
                    Cover Collections
                  </dt>
                  <dd className="text-sm text-[#211F1F]">
                    Classic, Nature &amp; Birthday Themes
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F5F2ED]/60 px-4 py-3">
                  <dt className="text-sm font-semibold text-[#6E6966]">
                    Minimum Custom Order
                  </dt>
                  <dd className="font-mono text-sm font-medium text-[#211F1F] tabular-nums">
                    10 Notebooks
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* Closing CTA Banner */}
        <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 sm:pb-16 md:px-12">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#211F1F] p-8 text-white shadow-md md:flex-row md:items-center md:p-10">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#FFDAD6]">
                READY TO ORDER
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white text-balance">
                Design Your Custom Notebook Online
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/80 text-pretty">
                Pick from Classic, Nature, or Birthday covers, upload your
                photo, and order from just 10 notebooks.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/customize-book"
                className="inline-flex items-center justify-center gap-2 rounded bg-[#D71920] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B01217]"
              >
                <span>Start Your Book Design</span>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
