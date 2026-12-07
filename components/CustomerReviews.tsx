import Link from "next/link";

export default function CustomerReviews() {
  return (
    <section className="reviews-section" id="reviews">
      <div className="section-container reviews-inner">
        <div className="reviews-copy">
          <p className="section-eyebrow">CUSTOMER FEEDBACK</p>
          <h2>Your experience matters to us.</h2>
          <p className="section-subtitle">
            We’re building a space for feedback from customers who have ordered
            with Dwarkadhish Paper Products.
          </p>
          <Link className="reviews-link" href="/contact">
            Share your feedback <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className="reviews-panel">
          <div className="reviews-stars" aria-label="Customer reviews">
            ★★★★★
          </div>
          <h3>Real orders. Real feedback.</h3>
          <p>
            Customer reviews will appear here as verified feedback is received.
            We don’t publish made-up testimonials.
          </p>
          <span className="reviews-mark">DPP / CUSTOMER VOICE</span>
        </div>
      </div>
    </section>
  );
}
