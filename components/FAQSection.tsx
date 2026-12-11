import Link from "next/link";

const questions = [
  {
    q: "Can I customise my own notebook?",
    a: "Yes. Visit the notebook customiser to explore available options, personalise your cover and send your design enquiry.",
  },
  {
    q: "Can I upload my own cover design or logo?",
    a: "You can add your own design details through the customiser. If you need help with a specific file or artwork, contact our team before ordering.",
  },
  {
    q: "Do you accept bulk and business enquiries?",
    a: "Yes. Schools, colleges, offices and businesses can contact us to discuss product specifications and quantities.",
  },
  {
    q: "What is the minimum order quantity?",
    a: "Minimum quantities can depend on the product and customisation. Please contact us with the book type and quantity you need.",
  },
  {
    q: "How can I ask about my order?",
    a: "Use the Contact page and share your order details. Our team can help with your enquiry.",
  },
];

export default function FAQSection() {
  return (
    <section className="bg-[#fbf8f2] px-5 py-16 sm:px-8 sm:py-20" id="faq">
      <div className="mx-auto grid max-w-[1160px] gap-9 md:grid-cols-[.8fr_1.2fr] md:gap-14">
        <div>
          <p className="text-[10px] font-extrabold tracking-[0.16em] text-[#c9232b]">
            NEED A HAND?
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#211f1f] sm:text-4xl">
            Frequently asked questions.
          </h2>
          <p className="mt-3 text-sm leading-7 text-[#6e6966]">
            A few helpful answers before you get started.
          </p>
          <Link
            className="mt-6 inline-flex text-xs font-bold text-[#c9232b] transition hover:underline"
            href="/contact"
          >
            Still have a question? Contact us ↗
          </Link>
        </div>
        <div className="divide-y divide-[#e5ded4] border-y border-[#e5ded4]">
          {questions.map((item, index) => (
            <details className="group py-5" key={item.q} open={index === 0}>
              <summary className="flex cursor-pointer list-none flex-nowrap! items-center justify-between gap-4 text-sm font-bold text-[#211f1f] marker:content-none">
                <span className="min-w-0">{item.q}</span>
                <b
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-base font-normal text-[#c9232b] transition group-open:rotate-45"
                  aria-hidden="true"
                >
                  +
                </b>
              </summary>
              <p className="max-w-2xl pt-3 pr-8 text-xs leading-6 text-[#6e6966]">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
