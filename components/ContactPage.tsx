"use client";

import React, { useState } from "react";
import Link from "next/link";
import { clearFieldError, validateForm } from "../lib/validation";

const INQUIRY_TOPICS = [
  { id: "custom", label: "Custom Order (10+ Books)", icon: "check" as const },
  { id: "bulk", label: "Bulk / Corporate Supply", icon: "briefcase" as const },
  { id: "school", label: "School & Institutional", icon: "school" as const },
  { id: "support", label: "Order Support & Dispatch", icon: "truck" as const },
];

const QUANTITY_OPTIONS = ["10–50", "50–250", "250–1K", "1,000+"];

function TopicIcon({
  icon,
  active,
}: {
  icon: "check" | "briefcase" | "school" | "truck";
  active: boolean;
}) {
  const cls = active
    ? "h-5 w-5 shrink-0 text-[#D71920]"
    : "h-5 w-5 shrink-0 text-[#6E6966]";

  if (active) {
    return (
      <svg
        className={cls}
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
    );
  }

  switch (icon) {
    case "check":
      return (
        <svg
          className={cls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      );
    case "briefcase":
      return (
        <svg
          className={cls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2" y="7" width="20" height="14" rx="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      );
    case "school":
      return (
        <svg
          className={cls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m4 6 8-4 8 4-8 4-8-4Z" />
          <path d="M6 10v5a6 3 0 0 0 12 0v-5" />
          <path d="M22 6v6" />
        </svg>
      );
    case "truck":
      return (
        <svg
          className={cls}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="1" y="3" width="15" height="13" />
          <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
          <circle cx="5.5" cy="18.5" r="2.5" />
          <circle cx="18.5" cy="18.5" r="2.5" />
        </svg>
      );
  }
}

export default function ContactPage() {
  const [selectedTopic, setSelectedTopic] = useState(
    "Custom Order (10+ Books)",
  );
  const [selectedQty, setSelectedQty] = useState("10–50");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validateForm(e.currentTarget)) {
      e.currentTarget.reportValidity();
      return;
    }
    const name = fullName.trim() || "there";
    const lines = [
      "*New Inquiry — Dwarkadhish Paper Products*",
      `*Inquiry Type:* ${selectedTopic}`,
      `*Name:* ${name}`,
      `*Phone / WhatsApp:* ${phone.trim()}`,
      email.trim() ? `*Email:* ${email.trim()}` : null,
      `*Estimated Quantity:* ${selectedQty} notebooks`,
      `*Requirement:* ${message.trim()}`,
    ].filter(Boolean);

    const url = `https://wa.me/919981543499?text=${encodeURIComponent(lines.join("\n"))}`;
    setWhatsappUrl(url);
    setSubmittedName(name);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#211F1F] antialiased">
      <main id="contact" className="flex-1">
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

            <div className="flex max-w-3xl flex-col items-start gap-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#FFDAD6] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#211F1F]">
                <span className="h-2 w-2 rounded-full bg-[#D71920]" />
                CONTACT DWARKADHISH PAPER PRODUCTS
              </span>

              <h1 className="text-4xl font-extrabold tracking-tight text-[#211F1F] sm:text-5xl text-balance leading-[1.12]">
                Let’s Talk Custom Notebooks &amp; Bulk Orders
              </h1>

              <p className="max-w-prose text-base leading-relaxed text-[#6E6966] sm:text-lg text-pretty">
                Whether you are ordering 10 personalised birthday notebooks or
                planning a bulk institutional supply for schools and offices,
                our Jamnagar team responds quickly with pricing and dispatch
                timelines.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="tel:+919981543499"
                  className="inline-flex items-center gap-2 rounded-full border border-[#E9E3DD] bg-white px-4 py-2.5 font-mono text-xs font-medium text-[#211F1F] transition-colors hover:border-[#D71920] hover:text-[#D71920]"
                >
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
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <span className="tabular-nums">+91 99815 43499</span>
                </a>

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
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  <span>Mon – Sat · 9:00 AM – 7:00 PM IST</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Main Inquiry Form + Direct Channels */}
        <section className="mx-auto max-w-7xl px-6 py-16 md:px-12">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            {/* Left: Interactive Inquiry Form */}
            <div className="rounded-2xl border border-[#E9E3DD] bg-white p-6 shadow-sm md:p-8 lg:col-span-7">
              <div className="mb-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
                  SEND AN INQUIRY
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#211F1F] text-balance">
                  Tell Us What You Need
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#6E6966] text-pretty">
                  Pick an inquiry type and share your quantity—we’ll get back
                  with artwork guidance and pricing.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                onInput={clearFieldError}
                className="space-y-6"
              >
                {/* Inquiry Type Selector */}
                <div>
                  <span className="mb-2.5 block text-sm font-semibold text-[#211F1F]">
                    Inquiry Type
                  </span>
                  <div
                    className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                    role="radiogroup"
                    aria-label="Inquiry Type"
                  >
                    {INQUIRY_TOPICS.map((topic) => {
                      const active = selectedTopic === topic.label;
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => setSelectedTopic(topic.label)}
                          className={
                            active
                              ? "flex items-center justify-between rounded-lg border-2 border-[#D71920] bg-[#FFF5F4] px-4 py-3 text-left transition-colors"
                              : "flex items-center justify-between rounded-lg border border-[#E9E3DD] bg-[#F5F2ED]/50 px-4 py-3 text-left transition-colors hover:border-[#8C8580]"
                          }
                        >
                          <span className="text-sm font-semibold text-[#211F1F]">
                            {topic.label}
                          </span>
                          <TopicIcon icon={topic.icon} active={active} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name & Phone */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="fullName"
                      className="mb-1.5 block text-sm font-semibold text-[#211F1F]"
                    >
                      Your Name
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Rajesh Patel"
                      className="w-full rounded border border-[#E9E3DD] bg-white px-3.5 py-2.5 text-sm text-[#211F1F] placeholder:text-[#6E6966]/60 focus:border-[#D71920] focus:outline-none focus:ring-1 focus:ring-[#D71920]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="phone"
                      className="mb-1.5 block text-sm font-semibold text-[#211F1F]"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded border border-[#E9E3DD] bg-white px-3.5 py-2.5 font-mono text-sm text-[#211F1F] placeholder:text-[#6E6966]/60 focus:border-[#D71920] focus:outline-none focus:ring-1 focus:ring-[#D71920]"
                    />
                  </div>
                </div>

                {/* Email & Estimated Quantity */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-1.5 block text-sm font-semibold text-[#211F1F]"
                    >
                      Email Address (Optional)
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full rounded border border-[#E9E3DD] bg-white px-3.5 py-2.5 text-sm text-[#211F1F] placeholder:text-[#6E6966]/60 focus:border-[#D71920] focus:outline-none focus:ring-1 focus:ring-[#D71920]"
                    />
                  </div>
                  <div>
                    <span className="mb-1.5 block text-sm font-semibold text-[#211F1F]">
                      Estimated Quantity
                    </span>
                    <div className="grid grid-cols-4 gap-2">
                      {QUANTITY_OPTIONS.map((qty) => {
                        const active = selectedQty === qty;
                        return (
                          <button
                            key={qty}
                            type="button"
                            onClick={() => setSelectedQty(qty)}
                            className={
                              active
                                ? "rounded border border-[#D71920] bg-[#FFF5F4] py-2.5 font-mono text-xs font-medium text-[#D71920] transition-colors"
                                : "rounded border border-[#E9E3DD] bg-[#F5F2ED]/50 py-2.5 font-mono text-xs font-medium text-[#6E6966] transition-colors hover:border-[#8C8580]"
                            }
                          >
                            {qty}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="message"
                    className="mb-1.5 block text-sm font-semibold text-[#211F1F]"
                  >
                    Requirement Details
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share cover collection (Classic, Nature, or Birthday), custom logo/photo needs, or delivery city..."
                    className="w-full rounded border border-[#E9E3DD] bg-white px-3.5 py-2.5 text-sm text-[#211F1F] placeholder:text-[#6E6966]/60 focus:border-[#D71920] focus:outline-none focus:ring-1 focus:ring-[#D71920]"
                  />
                </div>

                {/* Submit Row */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded bg-[#D71920] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B01217] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D71920]"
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
                      <line x1="22" y1="2" x2="11" y2="13" />
                      <polygon points="22 2 15 22 11 13 2 9 22 2" />
                    </svg>
                    <span>Send Enquiry</span>
                  </button>
                  <span className="text-sm text-[#6E6966]">
                    Opens WhatsApp directly • Typical reply within 2 hours
                  </span>
                </div>

                {/* Confirmation Banner */}
                {submittedName && (
                  <div className="flex items-start gap-3 rounded-xl border border-[#E9E3DD] bg-[#F5F2ED] p-4">
                    <svg
                      className="h-5 w-5 shrink-0 text-[#D71920]"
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
                    <div>
                      <p className="text-sm font-semibold text-[#211F1F]">
                        Opening WhatsApp...
                      </p>
                      <p className="mt-0.5 text-sm text-[#6E6966]">
                        Thanks {submittedName}! Your {selectedTopic} inquiry (
                        {selectedQty} books) is ready to send on WhatsApp.
                      </p>
                      {whatsappUrl && (
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#D71920] underline underline-offset-4 hover:text-[#B01217]"
                        >
                          Open WhatsApp now
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </form>
            </div>

            {/* Right: Direct Channels */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              <div className="rounded-2xl border border-[#E9E3DD] bg-white p-6 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
                  DIRECT CHANNELS
                </p>
                <h3 className="mt-2 text-2xl font-bold text-[#211F1F]">
                  Reach Our Jamnagar Unit
                </h3>

                <div className="mt-5 divide-y divide-[#E9E3DD]">
                  <div className="flex items-start gap-4 pb-4">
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
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-base font-semibold text-[#211F1F]">
                        Call or WhatsApp Sales
                      </p>
                      <p className="mt-0.5 font-mono text-sm font-medium text-[#211F1F] tabular-nums">
                        +91 99815 43499
                      </p>
                      <p className="mt-1 text-sm text-[#6E6966]">
                        Direct support for custom orders, artwork checks &amp;
                        bulk quotes.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 py-4">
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
                        <path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
                      </svg>
                    </span>
                    <div>
                      <p className="text-base font-semibold text-[#211F1F]">
                        Manufacturing Plant
                      </p>
                      <p className="mt-0.5 text-sm text-[#211F1F]">
                        Dwarkadhish Paper Products
                      </p>
                      <p className="mt-0.5 text-sm text-[#6E6966]">
                        H230, OPP. PANCHKOSHI 'B' POLICE STATAION, DARED GIDC,
                        PHASE 2, JAMANGAR, GUJARAT - 361004
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 pt-4">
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
                      <p className="text-base font-semibold text-[#211F1F]">
                        Pan-India Dispatch
                      </p>
                      <p className="mt-0.5 text-sm text-[#6E6966]">
                        Moisture-safe shrink-wrapped cartons shipped across
                        Gujarat &amp; India.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
