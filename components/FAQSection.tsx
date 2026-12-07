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
    <section className="faq-section" id="faq">
      <div className="section-container faq-layout">
        <div className="faq-heading">
          <p className="section-eyebrow">NEED A HAND?</p>
          <h2>Frequently asked questions.</h2>
          <p className="section-subtitle">
            A few helpful answers before you get started.
          </p>
          <a className="faq-contact" href="/contact">
            Still have a question? Contact us ↗
          </a>
        </div>
        <div className="faq-list">
          {questions.map((item, index) => (
            <details className="faq-item" key={item.q} open={index === 0}>
              <summary>
                <span>{item.q}</span>
                <b aria-hidden="true">+</b>
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
