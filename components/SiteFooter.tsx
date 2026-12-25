import Link from "next/link";
import { FaInstagram, FaWhatsapp } from "react-icons/fa";

const linkClass =
  "text-[14px] leading-snug text-slate-500 transition-colors hover:text-[#c9232b]";

export default function SiteFooter() {
  return (
    <footer
      id="contact"
      className="relative isolate overflow-hidden px-5 text-[#202b3c] sm:px-8 lg:px-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-5 bottom-6 -z-10 whitespace-nowrap text-[clamp(28px,12vw,170px)] font-black leading-none tracking-[-0.075em] text-red-900/[0.035]"
      >
        DWARKADHISH
      </div>

      <div /* 2 columns on phones/tablets (the "!" beats the global `main .grid` one-column rule); 4 on desktop. */
        className="mx-auto grid max-w-[1240px] gap-x-6 gap-y-9 py-10 max-lg:grid-cols-2! sm:py-14 lg:grid-cols-[1.45fr_.75fr_1fr_1.05fr] lg:gap-[42px]"
      >
        <div className="col-span-2 lg:col-span-1" id="about">
          <div className="flex items-center sm:pl-10">
            <img
              src="/logo-web.webp"
              alt="Dwarkadhish Paper Products"
              className="h-32 w-32 object-contain sm:h-50 sm:w-50"
            />
          </div>
          <p className="mt-3 max-w-[365px] sm:mt-5 text-[14px] leading-[1.85] text-slate-500">
            Thoughtfully made paper products for schools, offices, businesses
            and everyday ideas. Quality, trust and dependable service in every
            order.
          </p>
          <div className="mt-4 flex max-w-[365px] items-start gap-2.5 text-[12px] font-semibold leading-relaxed text-slate-500">
            <span className="mt-0.5 grid h-[25px] w-[25px] shrink-0 place-items-center rounded-lg bg-red-100 text-base text-[#c9232b]">
              ⌖
            </span>
            <span>
              H230, Opp. Panchkoshi &apos;B&apos; Police Station, Dared GIDC,
              Phase 2, Jamnagar, Gujarat - 361004
            </span>
          </div>
        </div>

        <div className="flex flex-col items-start gap-3.5 pt-2.5">
          <h3 className="mb-2 text-[13px] font-extrabold tracking-[0.15em] text-[#c9232b]">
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
          <h3 className="mb-2 text-[13px] font-extrabold tracking-[0.15em] text-[#c9232b]">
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

        <div className="col-span-2 flex flex-col items-start gap-3.5 pt-2.5 lg:col-span-1">
          <h3 className="mb-2 text-[13px] font-extrabold tracking-[0.15em] text-[#c9232b]">
            LET’S CONNECT
          </h3>
          <p className="max-w-[245px] text-[14px] leading-[1.75] text-slate-500">
            Have a requirement or a custom idea? We’d be happy to hear from you.
          </p>
          <a
            href="mailto:dwarkadhishpaperproducts@gmail.com"
            className="text-[13px] font-bold text-[#202b3c] transition-colors hover:text-[#c9232b]"
          >
            dwarkadhishpaperproducts@gmail.com{" "}
            <span className="ml-1 text-[#c9232b]">↗</span>
          </a>
          <div
            className="mt-2 flex items-center gap-3"
            aria-label="Social media and WhatsApp contact"
          >
            <a
              href="https://www.instagram.com/dwarkadhish_paper_products?fqnt=MXhyZjN4dGxxbWt3dw=="
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit Dwarkadhish Paper Products on Instagram"
              title="Instagram"
              className="grid h-11 w-11 place-items-center rounded-full border border-[#eadfda] bg-white text-[#c9232b] transition hover:border-[#c9232b] hover:bg-[#fff5f4]"
            >
              <FaInstagram aria-hidden="true" className="h-5 w-5" />
            </a>
            <a
              href="https://wa.me/919981543499"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with Dwarkadhish Paper Products on WhatsApp"
              title="WhatsApp: +91 99815 43499"
              className="grid h-11 w-11 place-items-center rounded-full border border-[#eadfda] bg-white text-[#16834a] transition hover:border-[#16834a] hover:bg-[#f0fff6]"
            >
              <FaWhatsapp aria-hidden="true" className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1240px] py-4">
        <nav
          className="flex flex-wrap items-center gap-x-6 gap-y-3"
          aria-label="Legal"
        >
          <Link
            className="text-[12px] text-slate-500 transition hover:text-[#c9232b]"
            href="/privacy-policy"
          >
            Privacy Policy
          </Link>
          <Link
            className="text-[12px] text-slate-500 transition hover:text-[#c9232b]"
            href="/cookie-policy"
          >
            Cookie Policy
          </Link>
          <Link
            className="text-[12px] text-slate-500 transition hover:text-[#c9232b]"
            href="/terms-and-conditions"
          >
            Terms & Conditions
          </Link>
          <Link
            className="text-[12px] text-slate-500 transition hover:text-[#c9232b]"
            href="/return-refund-policy"
          >
            Return & Refund
          </Link>
          <Link
            className="text-[12px] text-slate-500 transition hover:text-[#c9232b]"
            href="/shipping-policy"
          >
            Shipping Policy
          </Link>
          <a
            className="text-[12px] text-slate-500 transition hover:text-[#c9232b]"
            href="/cookie-policy#preferences"
          >
            Cookie Preferences
          </a>
        </nav>
      </div>

      <div className="mx-auto max-w-[1240px] border-t border-[#eee7e2] py-5">
        <p className="mb-3 text-[11px] font-extrabold tracking-[0.15em] text-[#c9232b]">
          BUILT BY
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <p className="text-sm font-bold text-[#202b3c]">Vivek Pankhaniya</p>
            <a
              className="block text-xs text-slate-500 transition hover:text-[#c9232b]"
              href="tel:+919327370047"
            >
              +91 93273 70047
            </a>
            <a
              className="block break-all text-xs text-slate-500 transition hover:text-[#c9232b]"
              href="mailto:vivekpankhaniya43@gmail.com"
            >
              vivekpankhaniya43@gmail.com
            </a>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-bold text-[#202b3c]">Kedar Thakar</p>
            <a
              className="block text-xs text-slate-500 transition hover:text-[#c9232b]"
              href="tel:+919662955278"
            >
              +91 96629 55278
            </a>
            <a
              className="block break-all text-xs text-slate-500 transition hover:text-[#c9232b]"
              href="mailto:kedarthakar5278@gmail.com"
            >
              kedarthakar5278@gmail.com
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto flex min-h-[68px] max-w-[1240px] flex-col items-start justify-center gap-3 py-4 text-[12px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <span>© 2026 Dwarkadhish Paper Products. All rights reserved.</span>
        <strong className="text-[10px] font-extrabold tracking-[0.1em] text-[#a8792b]">
          QUALITY <i className="px-1.5 not-italic text-[#c9232b]">·</i> TRUST{" "}
          <i className="px-1.5 not-italic text-[#c9232b]">·</i> MADE WITH CARE
        </strong>
      </div>
    </footer>
  );
}
