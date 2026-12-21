"use client";

import Link from "next/link";
import { useState } from "react";
import BookCoverSpread from "./BookCoverSpread";
import {
  BOOK_TEMPLATES,
  PRODUCT_LABEL_PATH,
  WARRIOR_LOGO_PATH,
} from "../lib/templates";

const NATURE_PREVIEW_TEMPLATES = [
  {
    id: "nature-youva-yellow",
    name: "Youva Yellow",
    color: "#FBBF04",
    overlayUrl: "/templates/nature/overlay1_youvayellow_clean.png",
  },
  {
    id: "nature-royal-blue",
    name: "Royal Blue",
    color: "#1D4ED8",
    overlayUrl: "/templates/nature/overlay2_royalblue_clean.png",
  },
  {
    id: "nature-emerald-green",
    name: "Emerald Green",
    color: "#059669",
    overlayUrl: "/templates/nature/overlay3_emeraldgreen_clean.png",
  },
];

const CLASSIC_PREVIEW_TEMPLATES = BOOK_TEMPLATES.slice(0, 3);

export default function StartBookDesignSection() {
  const [selectedCategory, setSelectedCategory] = useState<
    "classic" | "nature"
  >("nature");
  const [activeTemplateIdx, setActiveTemplateIdx] = useState(0);

  const listLength =
    selectedCategory === "classic"
      ? CLASSIC_PREVIEW_TEMPLATES.length
      : NATURE_PREVIEW_TEMPLATES.length;

  const safeIdx = activeTemplateIdx < listLength ? activeTemplateIdx : 0;
  const activeClassic = CLASSIC_PREVIEW_TEMPLATES[safeIdx];
  const activeNature = NATURE_PREVIEW_TEMPLATES[safeIdx];

  function handleSelectCategory(cat: "classic" | "nature") {
    setSelectedCategory(cat);
    setActiveTemplateIdx(0);
  }

  return (
    <section className="w-full bg-[#FAF8F4] px-5 py-14 sm:px-8 lg:px-10">
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1fr_1.08fr]">
        {/* LEFT: Content, Category Pills & CTA */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D71920]">
            CUSTOMISE YOUR NOTEBOOK
          </p>
          <h2 className="mt-3 text-3xl font-bold leading-[1.12] tracking-tight text-[#211F1F] sm:text-[36px]">
            Start your book design.
          </h2>
          <p className="mt-4 max-w-[460px] text-[15px] leading-6 text-[#6E6966]">
            Pick a collection, choose your minimal cover style and personalise
            your notebook with your own photo in seconds.
          </p>

          {/* Category Selection Cards */}
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleSelectCategory("classic")}
              className={`rounded-xl p-4 text-left transition ${
                selectedCategory === "classic"
                  ? "border-2 border-[#D71920] bg-[#FFF5F4]"
                  : "border border-[#E9E3DD] bg-white hover:border-[#D7B4A9]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#211F1F]">
                  Classic
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    selectedCategory === "classic"
                      ? "bg-[#D71920] text-white"
                      : "bg-[#F5F2ED] text-[#6E6966]"
                  }`}
                >
                  Front + Back
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-5 text-[#77716E]">
                Full cover customisation with your photos on both sides.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleSelectCategory("nature")}
              className={`rounded-xl p-4 text-left transition ${
                selectedCategory === "nature"
                  ? "border-2 border-[#D71920] bg-[#FFF5F4]"
                  : "border border-[#E9E3DD] bg-white hover:border-[#D7B4A9]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#211F1F]">Nature</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    selectedCategory === "nature"
                      ? "bg-[#D71920] text-white"
                      : "bg-[#F5F2ED] text-[#6E6966]"
                  }`}
                >
                  New
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-5 text-[#77716E]">
                Fixed scenic back cover with your custom photo on the front.
              </p>
            </button>
          </div>

          {/* Primary CTA & Quick Spec */}
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Link
              href="/customize-book"
              className="inline-flex items-center gap-2 rounded-3xl bg-[#D71920] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#b91620]"
            >
              Start Your Book Design <span aria-hidden="true">↗</span>
            </Link>
            <span className="text-xs font-semibold text-[#77716E]">
              176 Pages · 21.5 × 29.5 cm · Single Line
            </span>
          </div>
        </div>

        {/* RIGHT: Live Open-Book Mockup + 3 Steps */}
        <div className="rounded-2xl border border-[#E9E3DD] bg-white p-5 shadow-[0_12px_30px_rgba(33,31,31,0.04)] sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#211F1F]">
                Live Open-Book Preview
              </p>
              <p className="text-[11px] text-[#77716E]">
                {selectedCategory === "classic"
                  ? `Classic · ${activeClassic?.name ?? "Preview"}`
                  : `Nature · ${activeNature?.name ?? "Preview"}`}
              </p>
            </div>

            {/* Classic: 01/02/03 Pills | Nature: Color Swatches */}
            {selectedCategory === "classic" ? (
              <div className="flex items-center gap-1.5">
                {CLASSIC_PREVIEW_TEMPLATES.map((template, idx) => (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => setActiveTemplateIdx(idx)}
                    title={template.name}
                    aria-label={`Preview ${template.name}`}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                      safeIdx === idx
                        ? "bg-[#D71920] text-white"
                        : "border border-[#E9E3DD] bg-[#FDFBF8] text-[#6E6966] hover:border-[#D71920] hover:text-[#D71920]"
                    }`}
                  >
                    0{idx + 1}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {NATURE_PREVIEW_TEMPLATES.map((template, idx) => (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => setActiveTemplateIdx(idx)}
                    title={template.name}
                    aria-label={`Preview ${template.name}`}
                    style={{ backgroundColor: template.color }}
                    className={`h-5 w-5 rounded-full border border-black/15 transition ${
                      safeIdx === idx
                        ? "ring-2 ring-[#211F1F] ring-offset-2"
                        : "opacity-75 hover:opacity-100"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Open Book Frame */}
          <div className="rounded-lg bg-[#F5F2ED] p-3 sm:p-4">
            <div className="relative mx-auto w-full rounded-md bg-[#c9beb0] p-[6px] shadow-[0_14px_28px_rgba(55,42,30,0.16)]">
              {selectedCategory === "classic" && activeClassic ? (
                <BookCoverSpread
                  design={{ templateId: activeClassic.id }}
                  ariaLabel={`${activeClassic.name} notebook spread preview`}
                  className="rounded-[3px]"
                />
              ) : (
                <div className="relative aspect-[888/590] w-full overflow-hidden rounded-[3px] bg-white">
                  <img
                    src={activeNature.overlayUrl}
                    alt={`${activeNature.name} notebook spread preview`}
                    className="block h-full w-full object-fill"
                  />

                  {/* Bottom-left Product Label (back cover) */}
                  <img
                    src={`/${PRODUCT_LABEL_PATH}`}
                    alt="Dwarkadhish Paper Products Label"
                    className="pointer-events-none absolute bottom-0 left-0 z-10 w-[48.5%] select-none object-contain"
                  />

                  {/* Top-right Warrior Logo (front cover) */}
                  <img
                    src={`/${WARRIOR_LOGO_PATH}`}
                    alt="Warrior Logo"
                    className="pointer-events-none absolute right-[2.2%] top-[4.2%] z-10 w-[12%] select-none object-contain"
                  />
                </div>
              )}
            </div>
          </div>

          {/* 3 Steps Strip */}
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-[#E9E3DD] bg-[#FDFBF8] p-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#FFF2F0] text-[10px] font-bold text-[#D71920]">
                01
              </span>
              <p className="mt-2 text-xs font-bold text-[#211F1F]">
                Pick Category
              </p>
              <p className="mt-0.5 text-[10px] text-[#77716E]">
                Classic or Nature
              </p>
            </div>

            <div className="rounded-xl border border-[#E9E3DD] bg-[#FDFBF8] p-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#FFF2F0] text-[10px] font-bold text-[#D71920]">
                02
              </span>
              <p className="mt-2 text-xs font-bold text-[#211F1F]">
                Choose Style
              </p>
              <p className="mt-0.5 text-[10px] text-[#77716E]">
                Select cover colour
              </p>
            </div>

            <div className="rounded-xl border border-[#E9E3DD] bg-[#FDFBF8] p-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#FFF2F0] text-[10px] font-bold text-[#D71920]">
                03
              </span>
              <p className="mt-2 text-xs font-bold text-[#211F1F]">
                Upload Photo
              </p>
              <p className="mt-0.5 text-[10px] text-[#77716E]">
                Preview &amp; order
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
