export default function CustomizeSection() {
  return (
    <section className="customize-cta-section" id="customize">
      <div className="customize-cta-content">
        <span className="customize-cta-kicker">MADE TO BE YOURS</span>
        <a className="customize-cta-button" href="/customize-book">
          <span>Start designing</span>
          <span className="customize-cta-arrow" aria-hidden="true">
            ↗
          </span>
        </a>
        <span className="customize-cta-caption">
          Your ideas. Your style. Your notebook.
        </span>
      </div>
      <span
        className="customize-cta-orbit customize-cta-orbit-one"
        aria-hidden="true"
      />
      <span
        className="customize-cta-orbit customize-cta-orbit-two"
        aria-hidden="true"
      />
    </section>
  );
}
