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
  },
  {
    id: "nature",
    name: "Nature",
    description: "Explore nature-inspired notebook designs.",
    theme: "nature",
  },
] as const;

function CategoryArtwork({ theme }: { theme: "classic" | "nature" }) {
  const classic = theme === "classic";

  return (
    <div
      aria-hidden="true"
      className={`relative flex h-[210px] items-center justify-center overflow-hidden sm:h-[250px] ${classic ? "bg-[#f5e8d5]" : "bg-[#e7eee3]"}`}
    >
      <div
        className={`absolute -right-10 -top-16 h-52 w-52 rounded-full ${classic ? "bg-[#d9252b]/10" : "bg-[#56744d]/15"}`}
      />
      <div
        className={`absolute -bottom-24 -left-10 h-52 w-52 rounded-full ${classic ? "bg-[#d4a84a]/25" : "bg-[#a9b995]/35"}`}
      />
      <div
        className={`relative h-[160px] w-[118px] -rotate-[7deg] rounded-[5px] shadow-[14px_18px_28px_rgba(35,27,20,0.22)] transition duration-500 group-hover:-translate-y-2 group-hover:rotate-0 sm:h-[185px] sm:w-[136px] ${classic ? "bg-[#d9252b]" : "bg-[#526d49]"}`}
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
            <div className="absolute left-5 top-[55px] h-9 w-9 rounded-full border border-[#e9c77f]" />
            <span className="absolute left-[31px] top-[55px] font-serif text-[28px] italic text-[#f3d99e]">
              D
            </span>
            <span className="absolute bottom-8 left-5 text-[13px] font-extrabold tracking-wider text-white">
              CLASSIC
            </span>
          </>
        ) : (
          <>
            <span className="absolute left-5 top-[48px] font-serif text-[48px] leading-none text-[#dbe5ce]">
              ❧
            </span>
            <span className="absolute bottom-8 left-5 text-[13px] font-extrabold tracking-wider text-white">
              NATURE
            </span>
          </>
        )}
      </div>
    </div>
  );
}

export default function CustomizeBookCategoriesPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fbf8f2] px-5 py-10 text-[#211f1f]">
      <section className="w-full max-w-[900px]">
        <div className="mb-8 text-center sm:mb-10">
          <h1 className="text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
            Select Category
          </h1>
          <p className="mt-2 text-sm text-[#77716a]">
            Choose a notebook category to continue.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/customize-book/${category.id}`}
              className="group overflow-hidden rounded-xl border border-[#e5ded4] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#d4a84a] hover:shadow-[0_14px_35px_rgba(33,31,31,0.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9252b] focus-visible:ring-offset-4"
            >
              <CategoryArtwork theme={category.theme} />
              <div className="flex items-center justify-between gap-3 p-5">
                <div>
                  <h2 className="text-xl font-extrabold">{category.name}</h2>
                  <p className="mt-1 text-xs text-[#77716a]">
                    {category.description}
                  </p>
                </div>
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#d9252b] text-lg text-white transition group-hover:bg-[#ad171f] group-hover:translate-x-1"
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
