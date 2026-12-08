import Link from "next/link";

export default function CustomerReviews() {
  return (
    <section className="bg-white px-5 py-16 sm:px-8 sm:py-20" id="reviews">
      <div className="mx-auto grid max-w-[1160px] items-center gap-8 md:grid-cols-[1fr_.9fr] md:gap-14">
        <div>
          <p className="text-[10px] font-extrabold tracking-[0.16em] text-[#c9232b]">
            CUSTOMER FEEDBACK
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#211f1f] sm:text-4xl">
            Your experience matters to us.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-[#6e6966]">
            We’re building a space for feedback from customers who have ordered
            with Dwarkadhish Paper Products.
          </p>
          <Link
            className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#c9232b] transition hover:gap-3"
            href="/contact"
          >
            Share your feedback <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className="rounded-2xl border border-[#e5ded4] bg-[#fbf8f2] p-7 sm:p-9">
          <div
            className="text-lg tracking-[0.18em] text-[#c99a42]"
            aria-label="Customer reviews"
          >
            ★★★★★
          </div>
          <h3 className="mt-4 text-xl font-bold text-[#211f1f]">
            Real orders. Real feedback.
          </h3>
          <p className="mt-2 text-sm leading-7 text-[#6e6966]">
            Customer reviews will appear here as verified feedback is received.
            We don’t publish made-up testimonials.
          </p>
          <span className="mt-7 block text-[9px] font-extrabold tracking-[0.15em] text-[#a8792b]">
            DPP / CUSTOMER VOICE
          </span>
        </div>
      </div>
    </section>
  );
}
