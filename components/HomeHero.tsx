import Link from "next/link";

function NotebookShowcase() {
  return (
    <div
      className="relative hidden h-[410px] min-w-0 flex-1 items-center justify-center lg:flex"
      aria-label="Custom notebook preview"
    >
      <div className="absolute left-[22%] top-[14%] h-[300px] w-[235px] rotate-[-9deg] rounded-[12px] border border-[#c9b99d] bg-[#e7d8bd] shadow-[0_22px_45px_rgba(50,35,20,.16)]" />
      <div className="relative z-10 flex h-[330px] w-[250px] rotate-[5deg] flex-col items-center justify-center rounded-[12px] border border-[#d8c6a4] bg-gradient-to-br from-[#f8f1e3] via-[#fffdf8] to-[#e8d7b7] shadow-[0_25px_55px_rgba(50,35,20,.2)]">
        <span className="text-4xl font-black tracking-[-.12em] text-[#c9232b]">
          dp.
        </span>
        <span className="my-5 h-px w-16 bg-[#d4a84a]" />
        <strong className="text-center text-3xl font-extrabold leading-tight text-[#211f1f]">
          Ideas Into
          <br />
          Pages.
        </strong>
        <small className="mt-5 text-[9px] font-bold tracking-[.2em] text-[#8b8176]">
          YOUR STORY STARTS HERE
        </small>
      </div>
      <div className="absolute right-0 top-12 rounded-xl border border-[#eee4d8] bg-white p-4 shadow-xl">
        <strong className="block text-xs text-[#211f1f]">
          ✎ &nbsp;Make it yours
        </strong>
        <span className="mt-1 block text-[10px] text-[#77716e]">
          Text, colours & logo
        </span>
      </div>
      <div className="absolute bottom-10 left-0 rounded-xl border border-[#eee4d8] bg-white p-4 shadow-xl">
        <strong className="block text-xs text-[#211f1f]">
          ✓ &nbsp;Made for your needs
        </strong>
        <span className="mt-1 block text-[10px] text-[#77716e]">
          Personal or bulk orders
        </span>
      </div>
    </div>
  );
}

export default function HomeHero() {
  return (
    <section className="bg-[#fbf8f2] px-5 py-16 sm:px-8 sm:py-20 lg:min-h-[555px]">
      <div className="mx-auto flex min-h-full max-w-[1240px] items-center justify-between gap-12">
        <div className="w-full max-w-[590px] shrink-0">
          <div className="inline-flex min-h-8 items-center rounded-full bg-[#fcebeb] px-3 text-[10px] font-bold tracking-wide text-[#d9252b] sm:text-[11px]">
            PAPER PRODUCTS, MADE PERSONAL
          </div>
          <h1 className="mt-5 text-5xl font-extrabold leading-[1.05] tracking-[-2px] text-[#211f1f] sm:text-6xl">
            Your ideas.
            <br />
            Your notebook.
          </h1>
          <p className="text-5xl font-extrabold leading-tight tracking-[-2px] text-[#d9252b] sm:text-6xl">
            Your way.
          </p>
          <p className="mt-6 max-w-[525px] text-base leading-relaxed text-[#6e6966] sm:text-lg">
            From everyday stationery to notebooks designed by you, we bring
            thoughtful details and dependable manufacturing together in every
            page.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#d9252b] px-5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#ad171f]"
              href="/customize-book"
            >
              ✦ &nbsp;Customize Your Notebook
            </Link>
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#d9d0c5] bg-white px-5 text-sm font-bold text-[#211f1f] transition hover:border-[#d9252b] hover:text-[#d9252b]"
              href="/products"
            >
              Explore Products&nbsp; →
            </Link>
          </div>
        </div>
        <NotebookShowcase />
      </div>
    </section>
  );
}
