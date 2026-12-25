import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Customise Notebook Online with Photo | Dwarkadhish",
  description:
    "Design your own notebook with photo and logo. Customised books for birthdays, schools and offices. Minimum 10 books.",
};

const categories = [
  {
    id: "classic",
    number: "01",
    name: "Classic",
    description: "Explore classic notebook cover designs.",
    theme: "classic",
  },
  {
    id: "nature",
    number: "02",
    name: "Nature",
    description: "Explore nature-inspired notebook designs.",
    theme: "nature",
  },
  {
    id: "special-occasions",
    number: "03",
    name: "Special Occasions",
    description: "Explore Happy Birthday & celebration cover designs.",
    theme: "birthday",
  },
] as const;

const artwork = {
  classic: {
    bgClass: "bg-[#f5e8d5]",
    badgeText: "TIMELESS COLLECTION",
    imageSrc: "/classic-krishna.png",
  },
  nature: {
    bgClass: "bg-[#e7eee3]",
    badgeText: "NATURE COLLECTION",
    imageSrc: "/nature-mountain.png",
  },
  birthday: {
    bgClass: "bg-[#fbe9ea]",
    badgeText: "SPECIAL OCCASIONS",
    imageSrc: "/birthday-cover.png",
  },
};

function CategoryArtwork({ theme }: { theme: keyof typeof artwork }) {
  const { bgClass, badgeText, imageSrc } = artwork[theme];

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 flex items-center justify-center overflow-hidden ${bgClass}`}
    >
      <div className="absolute left-5 top-5 rounded-full border border-black/5 bg-white/45 px-3 py-1.5 text-[9px] font-bold tracking-[0.18em] text-[#665e53] md:hidden lg:block">
        {badgeText}
      </div>
      <Image
        src={imageSrc}
        alt=""
        width={958}
        height={1414}
        className="relative mt-6 h-[72%] w-auto -rotate-[7deg] rounded-[5px] shadow-[14px_18px_28px_rgba(35,27,20,0.22)] transition duration-500 group-hover:-translate-y-2 group-hover:rotate-0 group-active:rotate-0"
      />
    </div>
  );
}

export default function CustomizeBookCategoriesPage() {
  return (
    <main className="flex min-h-screen items-start justify-center bg-[#fbf8f2] px-3 py-4 text-[#211f1f] sm:px-5 sm:py-12 md:items-center">
      <section className="w-full max-w-[920px]">
        <div className="mb-4 flex justify-start sm:mb-7">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#e5ded4] bg-white px-4 py-2.5 text-xs font-bold text-[#514c45] shadow-sm transition hover:border-[#d9252b] hover:text-[#d9252b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9252b] focus-visible:ring-offset-2"
          >
            <span aria-hidden="true">←</span>
            Back to Home
          </Link>
        </div>

        <div className="mb-5 text-center sm:mb-10">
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

        <div className="grid gap-4 md:grid-cols-3 md:gap-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/customize-book/${category.id}`}
              className="group mx-auto flex aspect-square w-full max-w-[340px] flex-col overflow-hidden rounded-2xl border border-[#e ded4] bg-white shadow-[0_5px_18px_rgba(33,31,31,0.045)] transition duration-300 hover:-translate-y-1 hover:border-[#d4a84a] hover:shadow-[0_18px_40px_rgba(33,31,31,0.11)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9252b] focus-visible:ring-offset-4 md:max-w-none"
            >
              <div className="relative min-h-0 flex-1">
                <CategoryArtwork theme={category.theme} />
                <span className="absolute right-4 top-4 flex h-8 min-w-8 items-center justify-center rounded-full bg-white/90 px-2 text-[10px] font-extrabold text-[#514c45] shadow-sm">
                  {category.number}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 p-4">
                <div>
                  <h2 className="text-lg font-extrabold leading-6 tracking-tight">
                    {category.name}
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-[#77716a] md:hidden lg:block">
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
