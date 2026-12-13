import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Customise Your Notebook | Dwarkadhish Paper Products",
  description:
    "Choose a notebook collection and personalise your cover with Dwarkadhish Paper Products.",
};

const collections = [
  {
    id: "classic",
    number: "01",
    name: "Classic",
    subtitle: "Everyday notebooks, made personal.",
    description:
      "Explore timeless cover designs, add your own photo and personalise both sides of your notebook.",
    action: "Choose Classic",
    theme: "classic",
    features: ["Cover templates", "Photo upload", "Front & back customisation"],
  },
  {
    id: "nature",
    number: "02",
    name: "Nature",
    subtitle: "Bring a little nature to every page.",
    description:
      "Discover a nature-inspired collection and create a notebook cover that reflects your style.",
    action: "Choose Nature",
    theme: "nature",
    features: ["Nature-inspired designs", "Personalised cover", "Live preview"],
  },
] as const;

function CollectionVisual({ theme }: { theme: "classic" | "nature" }) {
  const classic = theme === "classic";
  return (
    <div
      aria-hidden="true"
      className={`relative flex min-h-[245px] items-center justify-center overflow-hidden sm:min-h-[300px] ${classic ? "bg-[#f6e8d0]" : "bg-[#e8eee4]"}`}
    >
      <div
        className={`absolute -right-10 -top-20 h-64 w-64 rounded-full ${classic ? "bg-[#d9252b]/10" : "bg-[#56744d]/10"}`}
      />
      <div
        className={`absolute -bottom-28 -left-16 h-64 w-64 rounded-full ${classic ? "bg-[#d4a84a]/20" : "bg-[#a9b995]/30"}`}
      />
      <div className="absolute left-5 top-5 text-[9px] font-extrabold tracking-[0.22em] text-[#756b5d]/70">
        DWARKADHISH NOTEBOOKS
      </div>
      <div className="absolute bottom-5 right-5 text-[9px] font-bold tracking-[0.18em] text-[#756b5d]/70">
        {classic ? "SIGNATURE SERIES" : "NATURE SERIES"}
      </div>
      <div
        className={`relative h-[190px] w-[140px] -rotate-[8deg] rounded-[5px] shadow-[18px_22px_30px_rgba(35,27,20,0.22)] transition duration-500 group-hover:-translate-y-2 group-hover:rotate-0 sm:h-[220px] sm:w-[160px] ${classic ? "bg-[#d9252b]" : "bg-[#526d49]"}`}
      >
        <div
          className={`absolute inset-y-0 left-0 w-[9px] ${classic ? "bg-[#ad171f]" : "bg-[#3d5537]"}`}
        />
        <div className="absolute inset-[12px] border border-white/35" />
        <div className="absolute left-[28px] top-[30px] text-[8px] font-bold tracking-[0.22em] text-white/80">
          {classic ? "YOUR NOTEBOOK" : "NATURE NOTES"}
        </div>
        {classic ? (
          <>
            <div className="absolute left-[28px] top-[68px] h-[42px] w-[42px] rounded-full border border-[#e9c77f] sm:top-[78px] sm:h-[48px] sm:w-[48px]" />
            <div className="absolute left-[39px] top-[69px] font-serif text-[32px] italic text-[#f3d99e] sm:left-[42px] sm:top-[79px] sm:text-[36px]">
              D
            </div>
            <div className="absolute bottom-[38px] left-[28px] text-[15px] font-extrabold tracking-[0.13em] text-white sm:text-[17px]">
              CLASSIC
            </div>
            <div className="absolute bottom-[23px] left-[28px] text-[6px] tracking-[0.2em] text-white/70">
              MAKE IT YOURS
            </div>
          </>
        ) : (
          <>
            <div className="absolute left-[28px] top-[55px] font-serif text-[58px] leading-none text-[#dbe5ce]">
              ❧
            </div>
            <div className="absolute bottom-[38px] left-[28px] text-[15px] font-extrabold tracking-[0.13em] text-white sm:text-[17px]">
              NATURE
            </div>
            <div className="absolute bottom-[23px] left-[28px] text-[6px] tracking-[0.2em] text-white/70">
              GROW YOUR IDEAS
            </div>
          </>
        )}
      </div>
      <div className="absolute bottom-[35px] left-[calc(50%+38px)] hidden h-[170px] w-[118px] rotate-[8deg] rounded-[5px] bg-[#ad171f] shadow-[10px_15px_25px_rgba(35,27,20,0.14)] sm:block" />
    </div>
  );
}

export default function CustomizeBookCategoriesPage() {
  return (
    <main className="min-h-screen bg-white text-[#211f1f]">
      <header className="border-b border-[#e5ded4] bg-white">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-4 sm:px-8">
          <div>
            <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#d9252b]">
              CUSTOM NOTEBOOKS
            </p>
            <p className="mt-1 text-[11px] text-[#6e6966]">
              Choose a collection to get started
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-[7px] border border-[#e5ded4] px-4 py-2.5 text-xs font-bold text-[#211f1f] transition hover:border-[#d9252b] hover:text-[#d9252b]"
          >
            <span aria-hidden="true">←</span> Back to Home
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden bg-[#fbf8f2]">
        <div className="absolute inset-y-0 right-0 hidden w-[34%] bg-[#f7ebcf] lg:block" />
        <div className="relative mx-auto max-w-[1240px] px-5 pb-12 pt-12 sm:px-8 sm:pb-16 sm:pt-16">
          <div className="max-w-[760px]">
            <p className="flex items-center gap-2 text-[11px] font-extrabold tracking-[0.13em] text-[#d9252b]">
              <span className="h-[2px] w-7 bg-[#d9252b]" /> MADE FOR YOUR IDEAS
            </p>
            <h1 className="mt-5 text-[40px] font-extrabold leading-[1.08] tracking-[-0.045em] sm:text-[58px]">
              Make it yours.
              <span className="block text-[#d9252b]">Cover to cover.</span>
            </h1>
            <p className="mt-5 max-w-[570px] text-[14px] leading-7 text-[#6e6966] sm:text-[16px]">
              Pick the collection that fits your style. Choose a design, upload
              a photo and create a notebook that is uniquely yours.
            </p>
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#e5ded4] pt-5">
            <span className="text-[10px] font-extrabold tracking-[0.16em] text-[#211f1f]">
              01{" "}
              <span className="ml-2 font-semibold text-[#6e6966]">
                CHOOSE COLLECTION
              </span>
            </span>
            <span className="text-[10px] font-semibold tracking-[0.13em] text-[#a39a8e]">
              02 PERSONALISE
            </span>
            <span className="text-[10px] font-semibold tracking-[0.13em] text-[#a39a8e]">
              03 PREVIEW & ORDER
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-extrabold tracking-[0.18em] text-[#d9252b]">
              THE COLLECTIONS
            </p>
            <h2 className="mt-2 text-[27px] font-extrabold tracking-[-0.03em] sm:text-[34px]">
              Find your cover style
            </h2>
          </div>
          <p className="hidden text-xs text-[#6e6966] sm:block">
            Select a collection to continue →
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {collections.map((collection) => (
            <Link
              key={collection.id}
              href={`/customize-book/${collection.id}`}
              className="group overflow-hidden rounded-[12px] border border-[#e5ded4] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#d4a84a] hover:shadow-[0_16px_42px_rgba(33,31,31,0.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9252b] focus-visible:ring-offset-4"
            >
              <div className="relative">
                <CollectionVisual theme={collection.theme} />
                <span className="absolute right-4 top-4 rounded-[5px] bg-white px-3 py-1.5 text-[9px] font-extrabold tracking-[0.12em] text-[#211f1f] shadow-sm">
                  COLLECTION {collection.number}
                </span>
              </div>
              <div className="p-5 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-[26px] font-extrabold tracking-[-0.035em] sm:text-[30px]">
                    {collection.name}
                  </h3>
                  <span className="h-1 w-12 rounded-full bg-[#d4a84a]" />
                </div>
                <p className="mt-1 text-[13px] font-bold text-[#d9252b]">
                  {collection.subtitle}
                </p>
                <p className="mt-4 max-w-[520px] text-[13px] leading-6 text-[#6e6966]">
                  {collection.description}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {collection.features.map((feature) => (
                    <span
                      key={feature}
                      className="rounded-[5px] bg-[#fbf8f2] px-3 py-2 text-[10px] font-semibold text-[#514c45]"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
                <div className="mt-7 flex min-h-[48px] items-center justify-between rounded-[7px] bg-[#d9252b] px-5 text-xs font-extrabold text-white transition group-hover:bg-[#ad171f]">
                  {collection.action}
                  <span
                    className="text-lg transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[#e5ded4] pt-7 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-extrabold text-[#211f1f]">
              Need notebooks for your school, office or business?
            </p>
            <p className="mt-1 text-xs leading-5 text-[#6e6966]">
              Get in touch with our team for custom and bulk requirements.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 text-xs font-extrabold text-[#d9252b] hover:underline"
          >
            Discuss a custom order <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
