import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Choose a Notebook Category | Dwarkadhish Paper Products",
  description:
    "Choose a Classic, Nature or Co-operative Company notebook to customise.",
};

const categories = [
  {
    id: "classic",
    name: "Classic",
    description: "Existing notebook cover designs",
    status: "Classic templates ready",
    note: "Hover to preview",
    stage: "bg-[#e9e2d8]",
    cover: "bg-gradient-to-br from-[#282321] via-[#171514] to-[#0b0a0a]",
  },
  {
    id: "nature",
    name: "Nature",
    description: "Nature collection · templates coming soon",
    status: "Templates coming soon",
    note: "Blank canvas ready",
    stage: "bg-[#e2e9e1]",
    cover: "bg-gradient-to-br from-[#174c3c] via-[#0d382d] to-[#09291f]",
  },
  {
    id: "cooperative",
    name: "Co-operative Company",
    description: "Company collection · templates coming soon",
    status: "Templates coming soon",
    note: "Logo & bulk ready",
    stage: "bg-[#e4e7ee]",
    cover: "bg-gradient-to-br from-[#1e2b44] via-[#111c31] to-[#0a1222]",
  },
] as const;

export default function CustomizeBookCategoriesPage() {
  return (
    <main className="min-h-screen bg-[#f7f4ef] font-[Arial,Helvetica,sans-serif] text-[#211F1F]">
      <header className="border-b border-[#e9e3dd] bg-white/80 px-5 py-4 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/"
            className="inline-flex rounded-lg border border-[#E9E3DD] px-4 py-2.5 text-sm font-semibold transition hover:border-[#D71920] hover:text-[#D71920]"
          >
            ← Back to Home
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-10 max-w-3xl">
          <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-[#D71920]">
            <span className="h-px w-7 bg-[#D71920]" /> Custom notebooks
            <span className="rounded-full bg-[#f2dfdc] px-3 py-1 text-[10px] tracking-[0.08em]">
              Bespoke edition
            </span>
          </p>
          <h1 className="mt-5 font-serif text-4xl font-semibold tracking-tight sm:text-6xl">
            Choose a category
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#6E6966]">
            Select the notebook collection you want to customise. Your editor
            opens on the next page.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3 md:gap-6">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={`/customize-book/${category.id}`}
              className="group flex flex-col rounded-[26px] border border-[#e9e3dd] bg-white p-5 shadow-[0_10px_30px_rgba(40,30,20,0.035)] transition duration-300 hover:-translate-y-1 hover:border-[#d8c5bd] hover:shadow-[0_18px_42px_rgba(40,30,20,0.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] sm:p-6"
            >
              <div className="mb-5 flex items-center justify-between gap-3">
                <span
                  className={`rounded-full border px-3 py-1.5 text-[10px] font-semibold ${category.id === "classic" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-amber-200 bg-amber-50 text-amber-800"}`}
                >
                  <span aria-hidden="true">● </span>
                  {category.status}
                </span>
                <span className="font-mono text-[10px] tracking-widest text-[#77716E]">
                  NO. 0{index + 1}
                </span>
              </div>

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
                  {category.id === "cooperative" && (
                    <>
                      <span className="relative text-[7px] tracking-[0.2em] text-white/65">
                        BESPOKE CORP
                      </span>
                      <span className="mt-4 flex h-9 w-9 items-center justify-center rounded-md bg-[#d71920] text-xs font-black">
                        CO
                      </span>
                      <span className="mt-3 font-serif text-[10px] tracking-[0.12em]">
                        CO-OPERATIVE
                      </span>
                      <span className="absolute inset-x-0 bottom-[19%] bg-white px-1 py-2 text-[6px] font-bold tracking-[0.1em] text-[#1e2b44]">
                        YOUR LOGO HERE
                      </span>
                    </>
                  )}
                </div>
                <span className="absolute bottom-3 right-3 rounded-full bg-white/85 px-3 py-1.5 text-[9px] text-[#6E6966] shadow-sm">
                  {category.note}
                </span>
              </div>

              <div className="flex flex-1 flex-col pt-6">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-serif text-2xl font-semibold leading-tight sm:text-[27px]">
                    {category.name}
                  </h2>
                  {category.id === "classic" ? (
                    <span className="pt-1 text-xs font-semibold text-[#77716E]">
                      Templates
                    </span>
                  ) : (
                    <span className="pt-1 text-xs font-semibold text-[#77716E]">
                      Bulk &amp; Teams
                    </span>
                  )}
                </div>
                <p className="mt-2 min-h-10 text-sm leading-5 text-[#77716E]">
                  {category.description}
                </p>
                <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[#D71920] transition group-hover:gap-3">
                  {category.id === "classic" ? "Choose classic" : "Open editor"}
                  <span aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
