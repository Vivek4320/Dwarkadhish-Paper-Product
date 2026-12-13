import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Customise Your Notebook | Dwarkadhish Paper Products",
  description:
    "Choose a notebook collection and personalise your cover with Dwarkadhish Paper Products.",
};

const collections = [
  {
    id: "classic",
    index: "01",
    name: "Classic Collection",
    shortName: "Classic",
    kicker: "TIMELESS BY DESIGN",
    description:
      "Clean, versatile cover designs for everyday notes, ideas and plans.",
    availability: "Available now",
    tone: "classic",
    bullets: [
      "Choose from cover templates",
      "Add your own photo",
      "Personalise front and back",
    ],
    action: "Customise classic",
  },
  {
    id: "nature",
    index: "02",
    name: "Nature Collection",
    shortName: "Nature",
    kicker: "INSPIRED BY NATURE",
    description:
      "A softer collection inspired by organic shapes, calm colours and the outdoors.",
    availability: "Explore collection",
    tone: "nature",
    bullets: [
      "Nature-inspired collection",
      "Personalise your cover",
      "Preview your notebook",
    ],
    action: "Explore nature",
  },
] as const;

function CoverArtwork({ tone }: { tone: "classic" | "nature" }) {
  const isClassic = tone === "classic";

  return (
    <div
      aria-hidden="true"
      className={`relative isolate flex h-[260px] items-center justify-center overflow-hidden rounded-[18px] ${isClassic ? "bg-[#172B4D]" : "bg-[#344D3B]"}`}
    >
      <div
        className={`absolute -left-20 -top-24 h-64 w-64 rounded-full blur-3xl ${isClassic ? "bg-[#D7A94A]/25" : "bg-[#B5C99A]/25"}`}
      />
      <div
        className={`absolute -bottom-32 -right-14 h-72 w-72 rounded-full blur-3xl ${isClassic ? "bg-[#4F78A8]/35" : "bg-[#D5B987]/25"}`}
      />
      <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
      <div className="absolute left-8 top-8 h-28 w-28 rounded-full border border-white/10" />
      <div className="absolute bottom-7 right-8 h-40 w-40 rounded-full border border-white/10" />

      <div
        className={`relative flex h-[205px] w-[148px] -rotate-[7deg] flex-col items-center overflow-hidden rounded-[5px] border border-white/30 shadow-[18px_24px_35px_rgba(0,0,0,0.35)] transition duration-500 group-hover:-translate-y-2 group-hover:rotate-0 ${isClassic ? "bg-[#F3EEE3] text-[#243653]" : "bg-[#E8E6D7] text-[#354C3B]"}`}
      >
        <div
          className={`absolute inset-[9px] border ${isClassic ? "border-[#B99A61]/60" : "border-[#72896C]/55"}`}
        />
        <div
          className={`absolute left-0 top-0 h-full w-[7px] ${isClassic ? "bg-[#D7A94A]" : "bg-[#82966D]"}`}
        />
        {isClassic ? (
          <>
            <span className="relative mt-8 text-[8px] font-bold tracking-[0.3em] text-[#8C754D]">
              DWARKADHISH
            </span>
            <span className="relative mt-5 flex h-12 w-12 items-center justify-center rounded-full border border-[#B99A61] font-serif text-2xl italic">
              D
            </span>
            <span className="relative mt-4 font-serif text-[15px] tracking-[0.2em]">
              CLASSIC
            </span>
            <span className="relative mt-1 text-[7px] tracking-[0.28em] text-[#8C806C]">
              NOTEBOOK SERIES
            </span>
            <span className="absolute bottom-7 text-[7px] tracking-[0.2em] text-[#8C806C]">
              A PLACE FOR IDEAS
            </span>
          </>
        ) : (
          <>
            <span className="relative mt-8 text-[8px] font-semibold tracking-[0.3em] text-[#718268]">
              BOTANICAL NOTES
            </span>
            <span className="relative mt-4 font-serif text-[52px] leading-none text-[#718268]">
              ❧
            </span>
            <span className="relative mt-3 font-serif text-[15px] tracking-[0.2em]">
              NATURE
            </span>
            <span className="relative mt-1 text-[7px] tracking-[0.25em] text-[#78836F]">
              COLLECTION
            </span>
            <span className="absolute bottom-7 text-[7px] tracking-[0.2em] text-[#78836F]">
              GROW YOUR IDEAS
            </span>
          </>
        )}
      </div>

      <span className="absolute bottom-4 right-4 rounded-full border border-white/20 bg-black/15 px-3 py-1.5 text-[9px] font-semibold tracking-[0.16em] text-white/80 backdrop-blur">
        {isClassic ? "SIGNATURE SERIES" : "NATURE SERIES"}
      </span>
    </div>
  );
}

export default function CustomizeBookCategoriesPage() {
  return (
    <main className="min-h-screen bg-[#F7F6F2] text-[#25231F]">
      <header className="border-b border-[#EAE7E0] bg-white">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-4 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-3"
            aria-label="Dwarkadhish Paper Products home"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C91F2A] font-serif text-xl font-bold text-white">
              D
            </span>
            <span className="leading-tight">
              <span className="block text-[11px] font-extrabold tracking-[0.17em]">
                DWARKADHISH
              </span>
              <span className="mt-1 block text-[9px] font-semibold tracking-[0.2em] text-[#8B857C]">
                PAPER PRODUCTS
              </span>
            </span>
          </Link>
          <Link
            href="/"
            className="rounded-full border border-[#E7E3DC] px-4 py-2.5 text-xs font-semibold text-[#514C45] transition hover:border-[#C91F2A] hover:text-[#C91F2A]"
          >
            <span aria-hidden="true">←</span>{" "}
            <span className="hidden sm:inline">Back to home</span>
            <span className="sm:hidden">Home</span>
          </Link>
        </div>
      </header>

      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_20%,rgba(215,190,145,0.18),transparent_36%),linear-gradient(180deg,#FBFAF7_0%,#F7F6F2_100%)]" />
        <div className="mx-auto max-w-[1240px] px-5 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-16">
          <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
            <div className="max-w-[700px]">
              <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-[#A28B68]">
                <span className="h-px w-7 bg-[#C91F2A]" />
                PERSONALISE YOUR NOTEBOOK
              </div>
              <h1 className="mt-5 font-serif text-[42px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[58px]">
                A notebook that
                <br />
                <span className="italic text-[#C91F2A]">starts with you.</span>
              </h1>
              <p className="mt-5 max-w-[560px] text-sm leading-7 text-[#777168] sm:text-[15px]">
                Pick a collection to begin. Choose a cover, add your own photo
                and make the notebook feel like yours.
              </p>
            </div>
            <div className="hidden items-center gap-3 pb-2 lg:flex">
              <div className="h-10 w-10 rounded-full border border-[#E4D8C5] bg-white p-2">
                <div className="h-full w-full rounded-full bg-[#C91F2A]" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-[#4B463F]">
                  Made to be personal
                </p>
                <p className="mt-1 text-[10px] text-[#8C857B]">
                  Your cover. Your way.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 flex items-center gap-3 sm:mt-14">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C91F2A] text-[10px] font-bold text-white">
              1
            </span>
            <span className="text-[10px] font-bold tracking-[0.16em] text-[#514B43]">
              CHOOSE YOUR COLLECTION
            </span>
            <span className="h-px flex-1 bg-[#E5E0D7]" />
            <span className="text-[10px] text-[#A29A8F]">STEP 01 / 03</span>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2 lg:gap-7">
            {collections.map((collection) => (
              <Link
                key={collection.id}
                href={`/customize-book/${collection.id}`}
                className="group rounded-[24px] border border-[#E7E2D9] bg-white p-3 shadow-[0_8px_30px_rgba(48,39,26,0.035)] transition duration-300 hover:-translate-y-1 hover:border-[#D8C8B2] hover:shadow-[0_20px_50px_rgba(48,39,26,0.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C91F2A] focus-visible:ring-offset-4 sm:p-4"
              >
                <div className="flex items-center justify-between gap-3 px-2 pb-3 pt-1">
                  <span className="text-[9px] font-bold tracking-[0.18em] text-[#9B8D7B]">
                    {collection.kicker}
                  </span>
                  <span className="font-mono text-[10px] tracking-widest text-[#B4AA9C]">
                    {collection.index} / 02
                  </span>
                </div>
                <CoverArtwork tone={collection.tone} />
                <div className="px-2 pb-2 pt-6 sm:px-3 sm:pt-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-serif text-[27px] font-medium tracking-[-0.025em] sm:text-[30px]">
                      {collection.name}
                    </h2>
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#F3F1EB] px-3 py-1.5 text-[9px] font-semibold text-[#716A60]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#78936D]" />
                      {collection.availability}
                    </span>
                  </div>
                  <p className="mt-3 max-w-[520px] text-[13px] leading-6 text-[#777168]">
                    {collection.description}
                  </p>
                  <div className="mt-5 grid gap-2 border-t border-[#F0EDE7] pt-5 sm:grid-cols-3">
                    {collection.bullets.map((item) => (
                      <span
                        key={item}
                        className="flex items-start gap-2 text-[10px] leading-5 text-[#625D55]"
                      >
                        <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#C91F2A]" />
                        {item}
                      </span>
                    ))}
                  </div>
                  <div className="mt-6 flex min-h-[50px] items-center justify-between rounded-xl bg-[#24231F] px-4 text-xs font-bold text-white transition group-hover:bg-[#C91F2A] sm:px-5">
                    {collection.action}
                    <span
                      className="text-lg transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden="true"
                    >
                      →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-[#E8E2D8] bg-white/80 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div>
              <p className="text-xs font-bold text-[#39352F]">
                Looking for notebooks for your business or organisation?
              </p>
              <p className="mt-1 text-[11px] leading-5 text-[#827A70]">
                Our team can help with custom requirements and bulk enquiries.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex shrink-0 items-center gap-2 text-xs font-bold text-[#C91F2A] hover:underline"
            >
              Talk to our team <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#E9E5DE] bg-white">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-3 px-5 py-6 text-center sm:flex-row sm:px-8 sm:text-left">
          <p className="text-[10px] font-extrabold tracking-[0.16em] text-[#625A50]">
            DWARKADHISH PAPER PRODUCTS
          </p>
          <p className="text-[10px] text-[#958D82]">
            Thoughtfully made notebooks · Jamnagar, Gujarat
          </p>
          <Link
            href="/contact"
            className="text-[10px] font-bold text-[#C91F2A] hover:underline"
          >
            Contact us
          </Link>
        </div>
      </footer>
    </main>
  );
}
