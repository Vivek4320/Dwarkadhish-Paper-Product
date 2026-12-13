import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Choose a Notebook Category | Dwarkadhish Paper Products",
  description:
    "Choose a Classic, Nature or Co-operative Company notebook collection to customise.",
};

const categories = [
  {
    id: "classic",
    number: "01",
    name: "Classic",
    eyebrow: "EVERYDAY COLLECTION",
    description:
      "Explore our signature notebook covers and make the design your own.",
    status: "Ready to customise",
    available: true,
    theme: "classic",
    features: [
      "Signature cover designs",
      "Personal photo & text",
      "Live preview",
    ],
    cta: "Explore classic designs",
  },
  {
    id: "nature",
    number: "02",
    name: "Nature",
    eyebrow: "INSPIRED BY THE OUTDOORS",
    description:
      "A calm, nature-inspired collection for notebooks with a softer look.",
    status: "Collection preview",
    available: false,
    theme: "nature",
    features: [
      "Nature-inspired direction",
      "Personalised cover",
      "Live preview",
    ],
    cta: "Explore collection",
  },
] as const;

function CollectionArtwork({ theme }: { theme: string }) {
  return (
    <div
      className={`collection-art collection-art--${theme} relative flex min-h-[245px] items-center justify-center overflow-hidden rounded-[22px]`}
      aria-hidden="true"
    >
      <div className="absolute -left-12 -top-16 h-56 w-56 rounded-full border border-white/15" />
      <div className="absolute -bottom-28 -right-10 h-64 w-64 rounded-full border border-white/15" />
      <div className="absolute left-1/2 top-1/2 h-[210px] w-[210px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
      <div className="relative flex h-[190px] w-[142px] -rotate-[7deg] flex-col items-center justify-center overflow-hidden rounded-[7px] border border-white/20 bg-white/10 text-center shadow-[16px_22px_35px_rgba(0,0,0,0.28)] backdrop-blur-[2px] transition duration-500 group-hover:-translate-y-2 group-hover:rotate-0">
        <div className="absolute inset-[9px] rounded-[3px] border border-white/25" />
        <div className="absolute left-0 top-0 h-full w-[5px] bg-white/30" />
        {theme === "classic" ? (
          <>
            <span className="relative text-[8px] font-semibold tracking-[0.28em] text-[#F4D99D]">
              DWARKADHISH
            </span>
            <span className="relative mt-7 flex h-12 w-12 items-center justify-center rounded-full border border-[#E5C98D]/80 font-serif text-2xl italic text-[#F4D99D]">
              D
            </span>
            <span className="relative mt-4 font-serif text-[15px] tracking-[0.16em] text-white">
              CLASSIC
            </span>
            <span className="relative mt-1 text-[7px] tracking-[0.3em] text-white/60">
              NOTEBOOK SERIES
            </span>
            <span className="absolute bottom-5 text-[7px] tracking-[0.2em] text-white/55">
              EST. WITH CARE
            </span>
          </>
        ) : theme === "nature" ? (
          <>
            <span className="relative text-[8px] tracking-[0.25em] text-[#D8E8C9]">
              BOTANICAL
            </span>
            <span className="relative mt-5 text-5xl text-[#D8E8C9]">❧</span>
            <span className="relative mt-4 font-serif text-[15px] tracking-[0.18em] text-white">
              NATURE
            </span>
            <span className="absolute bottom-5 text-[7px] tracking-[0.2em] text-white/60">
              GROW WITH IDEAS
            </span>
          </>
        ) : (
          <>
            <span className="relative text-[8px] tracking-[0.24em] text-white/65">
              YOUR BRAND
            </span>
            <span className="relative mt-5 flex h-11 w-11 items-center justify-center rounded-xl border border-white/40 bg-white/10 text-sm font-bold text-white">
              CO
            </span>
            <span className="relative mt-4 font-serif text-[12px] tracking-[0.13em] text-white">
              CORPORATE
            </span>
            <span className="absolute bottom-5 text-[7px] tracking-[0.18em] text-white/60">
              MADE TOGETHER
            </span>
          </>
        )}
      </div>
      <span className="absolute bottom-4 right-4 rounded-full border border-white/20 bg-black/15 px-3 py-1.5 text-[9px] font-medium tracking-wide text-white/80 backdrop-blur">
        NOTEBOOK COLLECTION
      </span>
    </div>
  );
}

export default function CustomizeBookCategoriesPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#F7F5F1] font-[Arial,Helvetica,sans-serif] text-[#211F1F]">
      <header className="border-b border-[#E9E3DD] bg-white">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <Link
            href="/"
            className="group inline-flex items-center gap-3"
            aria-label="Dwarkadhish Paper Products home"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D71920] font-serif text-lg font-bold text-white shadow-sm">
              D
            </span>
            <span>
              <span className="block text-[11px] font-extrabold tracking-[0.16em]">
                DWARKADHISH
              </span>
              <span className="mt-0.5 block text-[9px] font-semibold tracking-[0.2em] text-[#8B8179]">
                PAPER PRODUCTS
              </span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#E9E3DD] bg-white px-4 py-2.5 text-xs font-bold text-[#514B47] transition hover:border-[#D71920] hover:text-[#D71920]"
          >
            <span aria-hidden="true">←</span> Back to Home
          </Link>
        </div>
      </header>

      <section className="relative mx-auto max-w-[1320px] px-5 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:px-12">
        <div className="pointer-events-none absolute -right-40 top-0 h-[420px] w-[420px] rounded-full bg-[#E9D8C8]/35 blur-3xl" />
        <div className="relative mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#E7D8C8] bg-white/75 px-4 py-2 text-[10px] font-extrabold tracking-[0.2em] text-[#B51D24] shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D71920]" />
            THE CUSTOM NOTEBOOK STUDIO
          </p>
          <h1 className="mt-6 font-serif text-[42px] font-semibold leading-[1.06] tracking-[-0.04em] sm:text-6xl">
            Start with a <span className="text-[#D71920]">collection.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#746D67] sm:text-base">
            Choose the style that suits your idea. Preview the collection,
            personalise your notebook and make it yours.
          </p>
        </div>

        <div className="relative mt-12 grid gap-5 lg:mt-16 lg:grid-cols-3 lg:gap-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/customize-book/${category.id}`}
              className="group flex min-w-0 flex-col rounded-[28px] border border-[#E8E1D9] bg-white p-4 shadow-[0_12px_35px_rgba(39,29,20,0.045)] transition duration-300 hover:-translate-y-1.5 hover:border-[#D8C6B9] hover:shadow-[0_24px_55px_rgba(39,29,20,0.11)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] focus-visible:ring-offset-4 sm:p-5"
            >
              <div className="mb-4 flex items-center justify-between gap-3 px-1">
                <span className="text-[9px] font-extrabold tracking-[0.2em] text-[#A69A8E]">
                  {category.eyebrow}
                </span>
                <span className="font-mono text-[10px] font-semibold tracking-widest text-[#B8AEA4]">
                  {category.number} / 03
                </span>
              </div>

              <CollectionArtwork theme={category.theme} />
              <div
                className={`relative flex aspect-[1.06] items-center justify-center overflow-hidden rounded-2xl ${category.stage}`}
              >
                <div className="absolute h-[72%] aspect-square rounded-full border border-black/5" />
                <div
                  className={`relative flex h-[82%] aspect-[0.70] -rotate-2 flex-col items-center justify-center overflow-hidden rounded-[3px] text-center text-white shadow-[8px_12px_20px_rgba(0,0,0,0.28)] transition duration-500 group-hover:-translate-y-2 group-hover:rotate-0 ${category.cover}`}
                >
                  {category.id === "classic" && (
                    <>
                      <div className="absolute inset-[8%] rounded-[2px] border border-[#b99c69]/50" />
                      <div className="absolute right-0 top-0 h-full w-[5%] bg-[#d71920]" />
                      <span className="relative text-[8px] font-semibold tracking-[0.24em] text-[#d8bd83]">
                        ATELIER
                      </span>
                      <span className="mt-8 flex h-11 w-11 items-center justify-center rounded-full border border-[#b99c69]/70 font-serif text-xl italic text-[#d8bd83]">
                        C
                      </span>
                      <span className="mt-3 font-serif text-sm tracking-[0.15em]">
                        CLASSIC
                      </span>
                      <span className="mt-1 text-[7px] tracking-[0.25em] text-white/65">
                        EDITION
                      </span>
                      <span className="absolute bottom-[10%] text-[7px] tracking-[0.16em] text-white/60">
                        A5 · NOTEBOOK
                      </span>
                    </>
                  )}
                  {category.id === "nature" && (
                    <>
                      <div className="absolute left-0 top-0 h-full w-[8%] bg-[#c3a675]" />
                      <span className="relative text-[8px] font-semibold tracking-[0.22em] text-[#a9d0b8]">
                        HERBARIUM
                      </span>
                      <span
                        className="mt-5 text-5xl text-[#d6c18a]"
                        aria-hidden="true"
                      >
                        ♧
                      </span>
                      <span className="mt-4 font-serif text-sm tracking-[0.16em]">
                        NATURE
                      </span>
                      <span className="absolute bottom-[10%] text-[7px] tracking-[0.18em] text-white/60">
                        MADE WITH CARE
                      </span>
                    </>
                  )}
                </div>
                <span className="absolute bottom-3 right-3 rounded-full bg-white/85 px-3 py-1.5 text-[9px] text-[#6E6966] shadow-sm">
                  {category.note}
                </span>
              </div>

              <div className="flex flex-1 flex-col px-1 pb-1 pt-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-serif text-[26px] font-semibold leading-tight tracking-[-0.025em]">
                    {category.name}
                  </h2>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1.5 text-[9px] font-bold ${category.available ? "bg-[#EAF4EC] text-[#286B3A]" : "bg-[#F4F0EA] text-[#887B6D]"}`}
                  >
                    <span aria-hidden="true">● </span>
                    {category.status}
                  </span>
                </div>
                <p className="mt-3 min-h-[52px] text-[13px] leading-6 text-[#77716E]">
                  {category.description}
                </p>

                <ul className="mt-5 grid gap-2 border-t border-[#F0ECE7] pt-5">
                  {category.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-2.5 text-[11px] font-medium text-[#5F5954]"
                    >
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#F8EDEC] text-[9px] font-bold text-[#D71920]">
                        ✓
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>

                <span className="mt-7 flex min-h-12 items-center justify-between rounded-xl bg-[#211F1F] px-4 text-xs font-bold text-white transition group-hover:bg-[#D71920]">
                  {category.cta}
                  <span
                    className="text-base transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="relative mt-9 flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#E9E3DD] bg-white/75 px-5 py-5 text-center sm:flex-row sm:px-7 sm:text-left">
          <div>
            <p className="text-xs font-bold text-[#37312D]">
              Need a custom company notebook?
            </p>
            <p className="mt-1 text-[11px] leading-5 text-[#817870]">
              Choose the Co-operative Company collection to explore the
              company-focused editor.
            </p>
          </div>
          <Link
            href="/contact"
            className="shrink-0 text-xs font-extrabold text-[#D71920] transition hover:underline"
          >
            Talk to our team <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#E9E3DD] bg-white px-5 py-7 sm:px-8">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left lg:px-4">
          <p className="text-[10px] font-extrabold tracking-[0.16em] text-[#625A53]">
            DWARKADHISH PAPER PRODUCTS
          </p>
          <p className="text-[10px] text-[#948A81]">
            Thoughtfully made notebooks · Jamnagar, Gujarat
          </p>
          <Link
            href="/contact"
            className="text-[10px] font-bold text-[#D71920] hover:underline"
          >
            Contact us
          </Link>
        </div>
      </footer>
    </main>
  );
}
