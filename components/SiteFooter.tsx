import Link from "next/link";

const linkClass =
  "text-xs leading-relaxed text-slate-500 transition-colors hover:text-[#c9232b]";

export default function SiteFooter() {
  return (
    <footer
      id="contact"
      className="relative isolate overflow-hidden border-t-4 border-[#c9232b] bg-[#eef1f5] px-5 text-[#202b3c] sm:px-8 lg:px-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-5 bottom-6 -z-10 whitespace-nowrap text-[clamp(70px,12vw,170px)] font-black leading-none tracking-[-0.075em] text-slate-800/[0.035]"
      >
        DWARKADHISH
      </div>

      <div className="mx-auto grid max-w-[1240px] gap-10 py-12 sm:py-14 lg:grid-cols-[1.45fr_.75fr_1fr_1.05fr] lg:gap-[42px]">
        <div id="about">
          <div className="flex items-center gap-3.5">
            <span className="grid h-[88px] w-[88px] shrink-0 place-items-center overflow-hidden rounded-xl border border-white/10 bg-[#1d1b1b] shadow-[0_9px_24px_rgba(23,29,39,.14)] sm:h-[104px] sm:w-[104px]">
              <img
                src="/Logo.png"
                alt="Dwarkadhish Paper Products"
                className="h-full w-full object-contain"
              />
            </span>
            <div>
              <h2 className="max-w-[245px] text-sm font-extrabold leading-relaxed tracking-[0.025em]">
                DWARKADHISH PAPER PRODUCTS
              </h2>
              <span className="mt-1.5 block text-xs font-bold text-[#a8792b]">
                Give more than expected.
              </span>
            </div>
          </div>
          <p className="mt-5 max-w-[365px] text-[13px] leading-[1.85] text-slate-500">
            Thoughtfully made paper products for schools, offices, businesses
            and everyday ideas. Quality, trust and dependable service in every
            order.
          </p>
          <div className="mt-4 flex items-center gap-2 text-[11px] font-semibold text-slate-500">
            <span className="grid h-[25px] w-[25px] place-items-center rounded-lg bg-red-100 text-base text-[#c9232b]">
              ⌖
            </span>
            <span>Jamnagar, Gujarat, India</span>
          </div>
        </div>

        <div className="flex flex-col items-start gap-3.5 pt-2.5">
          <h3 className="mb-2 text-[10px] font-extrabold tracking-[0.15em] text-[#c9232b]">
            EXPLORE
          </h3>
          <Link className={linkClass} href="/">
            Home
          </Link>
          <Link className={linkClass} href="/products">
            Our Products
          </Link>
          <Link className={linkClass} href="/customize-book">
            Customize Book
          </Link>
          <Link className={linkClass} href="/about">
            About Us
          </Link>
        </div>

        <div className="flex flex-col items-start gap-3.5 pt-2.5">
          <h3 className="mb-2 text-[10px] font-extrabold tracking-[0.15em] text-[#c9232b]">
            HELP & SUPPORT
          </h3>
          <Link className={linkClass} href="/contact">
            Contact Us
          </Link>
          <Link className={linkClass} href="/contact">
            Bulk Enquiries
          </Link>
          <Link className={linkClass} href="/contact">
            Custom Orders
          </Link>
          <Link className={linkClass} href="/contact">
            Frequently Asked Questions
          </Link>
        </div>

        <div className="flex flex-col items-start gap-3.5 pt-2.5">
          <h3 className="mb-2 text-[10px] font-extrabold tracking-[0.15em] text-[#c9232b]">
            LET’S CONNECT
          </h3>
          <p className="max-w-[245px] text-xs leading-[1.75] text-slate-500">
            Have a requirement or a custom idea? We’d be happy to hear from you.
          </p>
          <a
            href="mailto:info@dwarkadhishpaper.in"
            className="text-xs font-bold text-[#202b3c] transition-colors hover:text-[#c9232b]"
          >
            info@dwarkadhishpaper.in{" "}
            <span className="ml-1 text-[#c9232b]">↗</span>
          </a>
          <Link
            href="/contact"
            className="mt-1.5 inline-flex items-center gap-5 rounded border border-[#c9232b] bg-[#c9232b] px-4 py-3 text-[10px] font-extrabold tracking-[0.07em] text-white transition hover:-translate-y-0.5 hover:bg-[#a91e25] hover:shadow-lg"
          >
            Get in touch <span>→</span>
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-[1240px] border-y border-slate-300/80 py-4">
        <nav
          className="flex flex-wrap items-center gap-x-6 gap-y-3"
          aria-label="Legal"
        >
          <Link
            className="text-[10px] text-slate-500 transition hover:text-[#c9232b]"
            href="/privacy-policy"
          >
            Privacy Policy
          </Link>
          <Link
            className="text-[10px] text-slate-500 transition hover:text-[#c9232b]"
            href="/cookie-policy"
          >
            Cookie Policy
          </Link>
          <Link
            className="text-[10px] text-slate-500 transition hover:text-[#c9232b]"
            href="/terms-and-conditions"
          >
            Terms & Conditions
          </Link>
          <Link
            className="text-[10px] text-slate-500 transition hover:text-[#c9232b]"
            href="/return-refund-policy"
          >
            Return & Refund
          </Link>
          <Link
            className="text-[10px] text-slate-500 transition hover:text-[#c9232b]"
            href="/shipping-policy"
          >
            Shipping Policy
          </Link>
          <a
            className="text-[10px] text-slate-500 transition hover:text-[#c9232b]"
            href="/cookie-policy#preferences"
          >
            Cookie Preferences
          </a>
        </nav>
      </div>

      <div className="mx-auto flex min-h-[68px] max-w-[1240px] flex-col items-start justify-center gap-3 py-4 text-[10px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <span>© 2026 Dwarkadhish Paper Products. All rights reserved.</span>
        <strong className="text-[9px] font-extrabold tracking-[0.1em] text-[#a8792b]">
          QUALITY <i className="px-1.5 not-italic text-[#c9232b]">·</i> TRUST{" "}
          <i className="px-1.5 not-italic text-[#c9232b]">·</i> MADE WITH CARE
        </strong>
      </div>
    </footer>
  );
}
