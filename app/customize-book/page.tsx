import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Select Category | Dwarkadhish Paper Products",
  description: "Select a notebook category to customise.",
};

const categories = [
  {
    id: "classic",
    name: "Classic",
    description: "Explore classic notebook cover designs.",
    theme: "classic",
    number: "01",
  },
  {
    id: "nature",
    name: "Nature",
    description: "Explore nature-inspired notebook designs.",
    theme: "nature",
    number: "02",
  },
] as const;

function CategoryArtwork({ theme }: { theme: "classic" | "nature" }) {
  const classic = theme === "classic";

  return (
    <div
      aria-hidden="true"
      className={`relative flex h-[220px] items-center justify-center overflow-hidden sm:h-[270px] ${classic ? "bg-[#f5e8d5]" : "bg-[#e7eee3]"}`}
    >
      <div
        className={`absolute -right-12 -top-20 h-60 w-60 rounded-full blur-[1px] ${classic ? "bg-[#d9252b]/10" : "bg-[#56744d]/15"}`}
      />
      <div
        className={`absolute -bottom-28 -left-12 h-60 w-60 rounded-full ${classic ? "bg-[#d4a84a]/25" : "bg-[#a9b995]/35"}`}
      />
      <div className="absolute left-5 top-5 rounded-full border border-black/5 bg-white/45 px-3 py-1.5 text-[9px] font-bold tracking-[0.18em] text-[#665e53]">
        {classic ? "TIMELESS COLLECTION" : "NATURE COLLECTION"}
      </div>
      <div
        className={`relative h-[170px] w-[124px] -rotate-[7deg] rounded-[5px] shadow-[14px_18px_28px_rgba(35,27,20,0.22)] transition duration-500 group-hover:-translate-y-2 group-hover:rotate-0 sm:h-[195px] sm:w-[142px] ${classic ? "bg-[#d9252b]" : "bg-[#526d49]"}`}
      >
        <div
          className={`absolute inset-y-0 left-0 w-[8px] ${classic ? "bg-[#ad171f]" : "bg-[#3d5537]"}`}
        />
        <div className="absolute inset-[10px] border border-white/35" />
        <div className="absolute left-5 top-6 text-[7px] font-bold tracking-[0.2em] text-white/80">
          {classic ? "YOUR NOTEBOOK" : "NATURE NOTES"}
        </div>
        {classic ? (
          <>
            <div className="absolute left-5 top-[58px] h-10 w-10 rounded-full border border-[#e9c77f]" />
            <span className="absolute left-[33px] top-[57px] font-serif text-[30px] italic text-[#f3d99e]">
              D
            </span>
            <span className="absolute bottom-8 left-5 text-[14px] font-extrabold tracking-wider text-white">
              CLASSIC
            </span>
            <span className="absolute bottom-4 left-5 text-[6px] tracking-[0.2em] text-white/70">
              MAKE IT YOURS
            </span>
          </>
        ) : (
          <>
            <span className="absolute left-5 top-[48px] font-serif text-[52px] leading-none text-[#dbe5ce]">
              ❧
            </span>
            <span className="absolute bottom-8 left-5 text-[14px] font-extrabold tracking-wider text-white">
              NATURE
            </span>
            <span className="absolute bottom-4 left-5 text-[6px] tracking-[0.2em] text-white/70">
              GROW YOUR IDEAS
            </span>
          </>
        )}
      </div>
      <span className="absolute bottom-5 right-5 text-[9px] font-bold tracking-[0.16em] text-[#756b5d]/70">
        DWARKADHISH PAPER PRODUCTS
      </span>
    </div>
  );
}

export default function CustomizeBookCategoriesPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fbf8f2] px-5 py-8 text-[#211f1f] sm:py-12">
      <section className="w-full max-w-[920px]">
        <div className="mb-7 flex justify-start">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#e5ded4] bg-white px-4 py-2.5 text-xs font-bold text-[#514c45] shadow-sm transition hover:border-[#d9252b] hover:text-[#d9252b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9252b] focus-visible:ring-offset-2"
          >
            <span aria-hidden="true">←</span>
            Back to Home
          </Link>
        </div>

        <div className="mb-8 text-center sm:mb-10">
          <p className="mb-3 text-[10px] font-extrabold tracking-[0.22em] text-[#d9252b]">
            CUSTOM NOTEBOOKS
          </p>
          <h1 className="text-3xl font-extrabold tracking-[-0.045em] sm:text-[42px]">
            Select Category
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#77716a]">
            Choose the collection you like to start customising your notebook.
          </p>
          <div className="mx-auto mt-5 h-[3px] w-12 rounded-full bg-[#d4a84a]" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/customize-book/${category.id}`}
              className="group overflow-hidden rounded-2xl border border-[#e5ded4] bg-white shadow-[0_5px_18px_rgba(33,31,31,0.045)] transition duration-300 hover:-translate-y-1 hover:border-[#d4a84a] hover:shadow-[0_18px_40px_rgba(33,31,31,0.11)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9252b] focus-visible:ring-offset-4"
            >
              <div className="relative">
                <CategoryArtwork theme={category.theme} />
                <span className="absolute right-4 top-4 flex h-8 min-w-8 items-center justify-center rounded-full bg-white/90 px-2 text-[10px] font-extrabold text-[#514c45] shadow-sm">
                  {category.number}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 p-5 sm:p-6">
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight">
                    {category.name}
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-[#77716a]">
                    {category.description}
                  </p>
                </div>
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#d9252b] text-lg text-white transition duration-300 group-hover:translate-x-1 group-hover:bg-[#ad171f]"
                  aria-hidden="true"
                >
                  →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
