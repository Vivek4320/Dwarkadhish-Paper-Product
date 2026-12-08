import Link from "next/link";

export default function CustomizeSection() {
  return (
    <section
      className="relative isolate overflow-hidden bg-[#211f1f] px-5 py-16 text-white sm:px-8 sm:py-20"
      id="customize"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -top-32 -z-10 h-80 w-80 rounded-full border border-[#d4a84a]/20 shadow-[0_0_0_28px_rgba(212,168,74,.04),0_0_0_58px_rgba(212,168,74,.025)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-16 -z-10 h-96 w-96 rounded-full border border-[#d4a84a]/20 shadow-[0_0_0_30px_rgba(212,168,74,.04),0_0_0_62px_rgba(212,168,74,.025)]"
      />
      <div className="mx-auto flex max-w-[1160px] flex-col items-start gap-5">
        <span className="text-[10px] font-extrabold tracking-[0.18em] text-[#d4a84a]">
          MADE TO BE YOURS
        </span>
        <Link
          className="group inline-flex min-h-14 items-center gap-8 rounded-md bg-[#c9232b] px-6 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-[#ad171f] hover:shadow-xl"
          href="/customize-book"
        >
          <span>Start designing</span>
          <span
            className="text-lg transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
            aria-hidden="true"
          >
            ↗
          </span>
        </Link>
        <span className="text-xs text-white/65">
          Your ideas. Your style. Your notebook.
        </span>
      </div>
    </section>
  );
}
