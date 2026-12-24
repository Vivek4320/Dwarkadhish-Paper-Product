"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";

type Product = {
  id: number;
  name: string;
  category: string;
  detail: string;
  price?: number;
  oldPrice?: number;
  status: "Available" | "Coming Soon";
  badge?: string;
};

const products: Product[] = [
  {
    id: 1,
    name: "Warrior Single Line Notebook",
    category: "Single Line",
    detail: "Single Line · 200 pages · 29.5 × 20.5 cm",
    price: 90,
    oldPrice: 110,
    status: "Available",
    badge: "Popular",
  },
  {
    id: 2,
    name: "Customize Diary",
    category: "Customisable",
    detail: "Personalised diaries for everyday planning.",
    status: "Coming Soon",
    badge: "Bestseller",
  },
  {
    id: 3,
    name: "Customize Banner",
    category: "Customisable",
    detail: "Custom printed covers and promotional designs.",
    status: "Coming Soon",
  },
  {
    id: 4,
    name: "Customize File",
    category: "Stationery",
    detail: "Organise documents with customised files.",
    status: "Coming Soon",
  },
  {
    id: 5,
    name: "Customize Pen",
    category: "Stationery",
    detail: "Branded stationery for teams and events.",
    status: "Coming Soon",
  },
  {
    id: 6,
    name: "Customize Calendar",
    category: "Customisable",
    detail: "Desk calendars for homes and businesses.",
    status: "Coming Soon",
    badge: "New",
  },
  {
    id: 7,
    name: "Customize Business Card",
    category: "Customisable",
    detail: "Professional printed cards for your business.",
    status: "Coming Soon",
  },
  {
    id: 8,
    name: "Customize ID Cards",
    category: "Stationery",
    detail: "Identification cards for institutions and teams.",
    status: "Coming Soon",
  },
];

const categories = [
  "All Products",
  "Notebooks",
  "Single Line",
  "Long Books",
  "Customisable",
  "Stationery",
];
const WHATSAPP_NUMBER = "919981543499";

function whatsappLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function matchesCategory(product: Product, category: string) {
  const name = product.name.toLowerCase();
  return (
    category === "All Products" ||
    (category === "Notebooks" && name.includes("notebook")) ||
    (category === "Long Books" && name.includes("long book")) ||
    product.category === category
  );
}

export default function ProductsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All Products");
  const [sort, setSort] = useState("featured");

  const counts = useMemo(
    () =>
      Object.fromEntries(
        categories.map((item) => [
          item,
          products.filter((product) => matchesCategory(product, item)).length,
        ]),
      ) as Record<string, number>,
    [],
  );

  const visibleProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesQuery =
        !normalized ||
        [product.name, product.category, product.detail].some((value) =>
          value.toLowerCase().includes(normalized),
        );
      return matchesQuery && matchesCategory(product, category);
    });
    if (sort === "price-low") {
      filtered.sort(
        (a, b) =>
          (a.price ?? Number.MAX_SAFE_INTEGER) -
          (b.price ?? Number.MAX_SAFE_INTEGER),
      );
    }
    if (sort === "name") filtered.sort((a, b) => a.name.localeCompare(b.name));
    return filtered;
  }, [query, category, sort]);

  const hasFilters = query.trim() !== "" || category !== "All Products";

  return (
    <main className="pp-page min-h-screen bg-[#FAF7F2] font-[Arial,Helvetica,sans-serif] text-[#211F1E]">
      <div className="border-b border-[#E9E3DD] bg-white px-4 py-3 sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#E9E3DD] px-4 text-sm font-semibold transition hover:border-[#D71920] hover:text-[#D71920] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D71920]"
          >
            <span aria-hidden="true">←</span> Back to Home
          </Link>
          <nav
            aria-label="Breadcrumb"
            className="hidden text-xs text-[#77716D] sm:block"
          >
            <Link href="/" className="hover:text-[#D71920]">
              Home
            </Link>{" "}
            / <span className="font-semibold text-[#D71920]">Products</span>
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-3 pb-10 pt-3 sm:px-8 sm:pb-16 sm:pt-7 lg:px-10">
        <section className="relative overflow-hidden rounded-3xl bg-[linear-gradient(110deg,#FFF1EB_0%,#FFF8EE_55%,#F3F6FF_100%)] ring-1 ring-[#F0E4D7]">
          <div className="grid items-center gap-6 px-4 py-6 sm:px-10 sm:py-12 lg:grid-cols-[1.05fr_0.95fr] lg:px-14 lg:py-14">
            <div className="relative z-10">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-[11px] font-bold tracking-[0.16em] text-[#D71920] ring-1 ring-[#F0E4D7]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D71920]" /> MADE
                FOR YOUR EVERYDAY
              </p>
              <h1 className="mt-4 text-[28px] font-bold leading-[1.15] tracking-[-0.035em] text-[#161414] sm:text-4xl xl:text-5xl">
                Notebooks &amp; stationery,{" "}
                <span className="text-[#D71920]">made your way.</span>
              </h1>
              <p className="mt-4 max-w-lg text-[15px] leading-7 text-[#6B6560]">
                Quality paper products from Jamnagar. Pick a ready design or
                customise your own cover with your name, logo and colours.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/customize-book"
                  className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#D71920] px-7 text-sm font-bold text-white shadow-[0_8px_20px_-6px_rgba(215,25,32,0.55)] transition hover:bg-[#B81720] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D71920]"
                  style={{ color: "#FFFFFF" }}
                >
                  Customise a notebook
                </Link>
                <a
                  href={whatsappLink(
                    "Hello, I would like to know more about your products.",
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#D9D2CA] bg-white px-7 text-sm font-semibold transition hover:border-[#D71920] hover:text-[#D71920]"
                >
                  Enquire on WhatsApp
                </a>
              </div>
            </div>
            <div
              aria-hidden="true"
              className="relative mx-auto hidden h-80 w-full max-w-md lg:block"
            >
              <div className="absolute inset-x-8 inset-y-4 rounded-full bg-white/70 blur-2xl" />
              <div className="absolute left-0 top-10 h-60 w-44 -rotate-6">
                <Image
                  src="/product1.png"
                  alt=""
                  fill
                  sizes="180px"
                  className="object-contain drop-shadow-[0_18px_22px_rgba(33,31,30,0.22)]"
                  priority
                />
              </div>
              <div className="absolute left-1/2 top-0 z-10 h-72 w-52 -translate-x-1/2">
                <Image
                  src="/product2.png"
                  alt=""
                  fill
                  sizes="210px"
                  className="object-contain drop-shadow-[0_22px_26px_rgba(33,31,30,0.25)]"
                  priority
                />
              </div>
              <div className="absolute right-0 top-14 h-56 w-44 rotate-6">
                <Image
                  src="/product6.png"
                  alt=""
                  fill
                  sizes="180px"
                  className="object-contain drop-shadow-[0_18px_22px_rgba(33,31,30,0.22)]"
                  priority
                />
              </div>
            </div>
          </div>
        </section>

        <section
          aria-label="Search and filter products"
          className="pp-filters sticky top-0 z-20 -mx-4 mt-5 border-y border-[#E9E3DD] bg-[#FAF7F2]/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="flex flex-1 gap-2">
              <label className="pp-search flex h-12 min-w-0 flex-1 items-center gap-3 rounded-full border border-[#D9D2CA] bg-white px-4 transition focus-within:border-[#D71920] focus-within:ring-4 focus-within:ring-[#D71920]/10">
                <span aria-hidden="true" className="text-lg text-[#77716D]">
                  ⌕
                </span>
                <span className="sr-only">Search products</span>
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search notebooks, diaries, pens..."
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#9A948F]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="grid h-7 w-7 place-items-center rounded-full text-[#77716D] hover:bg-[#F1ECE6]"
                  >
                    ✕
                  </button>
                )}
              </label>
              <label className="flex h-12 shrink-0 items-center gap-2 rounded-full border border-[#D9D2CA] bg-white pl-4 pr-3 text-sm">
                <span className="hidden text-[#77716D] sm:inline">Sort</span>
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  aria-label="Sort products"
                  className="w-20 cursor-pointer bg-transparent font-semibold outline-none sm:w-auto"
                >
                  <option value="featured">Featured</option>
                  <option value="name">Name</option>
                  <option value="price-low">Price: Low to High</option>
                </select>
              </label>
            </div>
          </div>
          <div
            role="group"
            aria-label="Product categories"
            className="pp-chips -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
          >
            {categories.map((item) => {
              const active = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(item)}
                  className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-2 py-2 text-center text-[11px] sm:px-4 sm:text-[13px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D71920] ${active ? "border-[#D71920] bg-[#D71920] text-white shadow-sm" : "border-[#E2DBD3] bg-white text-[#211F1E] hover:border-[#D71920] hover:text-[#D71920]"}`}
                >
                  {item}
                  <span
                    className={`rounded-full px-1.5 text-[11px] font-bold ${active ? "bg-white/25 text-white" : "bg-[#F1ECE6] text-[#77716D]"}`}
                  >
                    {counts[item]}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="mt-7 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-[-0.02em]">
              {category === "All Products" ? "Our Products" : category}
            </h2>
            <p className="mt-1 text-sm text-[#77716D]" aria-live="polite">
              {visibleProducts.length}{" "}
              {visibleProducts.length === 1 ? "product" : "products"}
              {query.trim() && <> for “{query.trim()}”</>}
            </p>
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("All Products");
              }}
              className="min-h-10 rounded-full px-3 text-sm font-semibold text-[#D71920] hover:bg-[#D71920]/10"
            >
              Clear filters
            </button>
          )}
        </div>

        {visibleProducts.length ? (
          <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {visibleProducts.map((product) => {
              const available = product.status === "Available";
              const discount =
                product.price && product.oldPrice
                  ? Math.round(
                      ((product.oldPrice - product.price) / product.oldPrice) *
                        100,
                    )
                  : 0;
              return (
                <article
                  key={product.id}
                  className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#EAE3DB] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#D9CFC4] hover:shadow-[0_18px_34px_-16px_rgba(33,31,30,0.28)]"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-[radial-gradient(circle_at_50%_35%,#FFFFFF_0%,#F6F1EA_70%)]">
                    <Image
                      src={`/product${product.id}.png`}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
                      className="object-contain p-4 transition-transform duration-500 group-hover:scale-105 sm:p-6"
                    />
                    {product.badge && (
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-[#D71920] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm sm:left-3 sm:top-3">
                        {product.badge}
                      </span>
                    )}
                    {!available && (
                      <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#211F1E]/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur sm:bottom-3 sm:left-3">
                        Coming soon
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-2.5 sm:p-5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#B08A2E]">
                      {product.category}
                    </p>
                    <h3 className="mt-1.5 text-[15px] font-bold leading-5 sm:text-base">
                      {product.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[#77716D] sm:text-[13px]">
                      {product.detail}
                    </p>
                    {available && product.price && (
                      <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="text-xl font-bold sm:text-2xl">
                          ₹{product.price}
                        </span>
                        {product.oldPrice && (
                          <span className="text-xs text-[#9A948F] line-through">
                            ₹{product.oldPrice}
                          </span>
                        )}
                        {discount > 0 && (
                          <span className="text-xs font-bold text-[#1B7F3B]">
                            {discount}% off
                          </span>
                        )}
                      </div>
                    )}
                    <div className="mt-auto pt-4">
                      {available ? (
                        <Link
                          href="/customize-book"
                          className="flex min-h-11 items-center justify-center rounded-full bg-[#D71920] px-2 py-2 text-center text-[11px] sm:px-4 sm:text-[13px] font-bold text-white transition hover:bg-[#B81720] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D71920]"
                          style={{ color: "#FFFFFF" }}
                        >
                          View &amp; Customise
                        </Link>
                      ) : (
                        <a
                          href={whatsappLink(
                            `Hello, I am interested in ${product.name}. Please share more details.`,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Enquire about ${product.name} on WhatsApp`}
                          className="flex min-h-11 items-center justify-center rounded-full border border-[#D9D2CA] bg-white px-2 py-2 text-center text-[11px] sm:px-4 sm:text-[13px] font-semibold transition hover:border-[#D71920] hover:text-[#D71920] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D71920]"
                        >
                          Enquire on WhatsApp
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-[#D9D2CA] bg-white px-5 py-16 text-center">
            <p className="text-lg font-bold">No products found</p>
            <p className="mt-2 text-sm text-[#77716D]">
              Try another search term or category.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("All Products");
              }}
              className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#D71920] px-6 text-sm font-bold text-white hover:bg-[#B81720]"
              style={{ color: "#FFFFFF" }}
            >
              Clear filters
            </button>
          </div>
        )}

        <section className="relative mt-14 overflow-hidden rounded-3xl bg-[#211F1E] px-6 py-10 text-white sm:px-10 sm:py-12">
          <div
            aria-hidden="true"
            className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#D71920]/30 blur-3xl"
          />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="text-[11px] font-bold tracking-[0.16em] text-[#E2BD64]">
                BULK &amp; CUSTOM ORDERS
              </p>
              <h2 className="mt-3 text-2xl font-bold leading-tight tracking-[-0.02em] sm:text-3xl">
                Need something special for your school, office or event?
              </h2>
              <p className="mt-3 text-sm leading-6 text-white/70">
                Tell us what you need and we will help you with designs,
                quantities and pricing.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row md:flex-col lg:flex-row">
              <a
                href={whatsappLink(
                  "Hello, I would like to place a bulk / custom order.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-7 text-sm font-bold text-[#211F1E] transition hover:bg-[#F6F1EA]"
              >
                Chat on WhatsApp
              </a>
              <Link
                href="/contact"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/30 px-7 text-sm font-semibold text-white transition hover:bg-white/10"
                style={{ color: "#FFFFFF" }}
              >
                Contact us
              </Link>
            </div>
          </div>
        </section>
      </div>

      <footer className="bg-[#211F1E] px-5 py-9 text-center text-white">
        <p className="text-base font-bold">DWARKADHISH PAPER PRODUCTS</p>
        <p className="mt-2 text-xs text-[#E2BD64]">Give more than expected.</p>
        <p className="mt-3 text-[13px] text-white">
          Quality stationery · Jamnagar, Gujarat
        </p>
        <div className="mt-5 flex justify-center gap-5 text-xs text-white/70">
          <Link href="/">Home</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </div>
      </footer>
    </main>
  );
}
