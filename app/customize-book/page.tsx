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
    label: "Browse classic templates",
  },
  {
    id: "nature",
    name: "Nature",
    description: "Nature collection · templates coming soon",
    label: "Open Nature editor",
  },
  {
    id: "cooperative",
    name: "Co-operative Company",
    description: "Company collection · templates coming soon",
    label: "Open company editor",
  },
] as const;

export default function CustomizeBookCategoriesPage() {
  return (
    <main className="min-h-screen bg-white font-[Arial,Helvetica,sans-serif] text-[#211F1F]">
      <header className="border-b border-[#E9E3DD] px-5 py-4 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/"
            className="inline-flex rounded-lg border border-[#E9E3DD] px-4 py-2.5 text-sm font-semibold transition hover:border-[#D71920] hover:text-[#D71920]"
          >
            ← Back to Home
          </Link>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-20">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#D71920]">
          Custom notebooks
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-[40px]">
          Choose a category
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6E6966] sm:text-base">
          Select the notebook collection you want to customise. The editor opens
          on the next page.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/customize-book/${category.id}`}
              className="group flex min-h-52 flex-col rounded-2xl border border-[#E9E3DD] bg-white p-6 transition hover:-translate-y-1 hover:border-[#D71920] hover:bg-[#FFF9F8] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D71920]"
            >
              <span className="text-lg font-bold">{category.name}</span>
              <span className="mt-2 text-sm leading-6 text-[#77716E]">
                {category.description}
              </span>
              <span className="mt-auto pt-8 text-xs font-bold text-[#D71920] group-hover:underline">
                {category.label} →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
