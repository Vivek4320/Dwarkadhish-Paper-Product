const points = [
  {
    number: "01",
    title: "Paper That Feels Right",
    detail:
      "Thoughtfully selected paper options for everyday writing, study and work.",
    icon: "✦",
  },
  {
    number: "02",
    title: "Made to Your Brief",
    detail:
      "Personalise book covers and choose the options that suit your project.",
    icon: "▤",
  },
  {
    number: "03",
    title: "For Every Order Size",
    detail:
      "Get in touch for individual requirements as well as school and business enquiries.",
    icon: "▦",
  },
  {
    number: "04",
    title: "Support When You Need It",
    detail:
      "Our team can help you discuss specifications before placing an order.",
    icon: "↗",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="why-section" id="why-choose-us">
      <div className="section-container">
        <div className="why-heading">
          <div>
            <p className="section-eyebrow">THE DWARKADHISH DIFFERENCE</p>
            <h2>Good ideas deserve good paper.</h2>
            <p className="section-subtitle">
              Practical paper products, personalisation and helpful support from
              start to finish.
            </p>
          </div>
          <span className="why-side-note">MADE FOR YOUR EVERYDAY</span>
        </div>
        <div className="why-grid">
          {points.map((point) => (
            <article className="why-card" key={point.number}>
              <div className="why-card-top">
                <span>{point.icon}</span>
                <small>{point.number}</small>
              </div>
              <h3>{point.title}</h3>
              <p>{point.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
