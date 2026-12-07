export default function CustomizeSection() {
  return (
    <section
      id="customize"
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "230px",
        padding: "48px 24px",
        overflow: "hidden",
        background:
          "linear-gradient(115deg, #fffdf8 0%, #f8f0e3 52%, #fffaf5 100%)",
        borderTop: "1px solid #eee5d9",
        borderBottom: "1px solid #eee5d9",
        textAlign: "center",
      }}
    >
      <style>{`
        @keyframes customizeCtaFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        .customize-cta-link:hover {
          transform: translateY(-3px);
          box-shadow: 0 16px 32px rgba(183, 29, 38, .25);
          background: #b91f28;
        }
        .customize-cta-link:hover .customize-cta-icon {
          transform: rotate(45deg);
          background: rgba(255,255,255,.2);
        }
        @media (max-width: 600px) {
          .customize-cta-link { min-width: 220px !important; }
        }
        @media (prefers-reduced-motion: reduce) {
          .customize-cta-link, .customize-cta-icon { transition: none !important; }
        }
      `}</style>

      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "18px",
        }}
      >
        <span
          style={{
            color: "#9a7130",
            fontSize: "11px",
            fontWeight: 800,
            letterSpacing: ".19em",
          }}
        >
          MADE TO BE YOURS
        </span>
        <a
          href="/customize-book"
          className="customize-cta-link"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "28px",
            minWidth: "260px",
            padding: "9px 10px 9px 28px",
            borderRadius: "999px",
            background: "#d9252b",
            color: "#fff",
            textDecoration: "none",
            fontSize: "16px",
            fontWeight: 750,
            boxShadow: "0 10px 24px rgba(183, 29, 38, .18)",
            transition:
              "transform .2s ease, box-shadow .2s ease, background .2s ease",
          }}
        >
          <span>Start designing</span>
          <span
            className="customize-cta-icon"
            style={{
              display: "grid",
              placeItems: "center",
              width: "42px",
              height: "42px",
              borderRadius: "50%",
              background: "rgba(255,255,255,.14)",
              border: "1px solid rgba(255,255,255,.35)",
              fontSize: "21px",
              transition: "transform .2s ease, background .2s ease",
            }}
            aria-hidden="true"
          >
            ↗
          </span>
        </a>
        <span style={{ color: "#786f66", fontSize: "13px" }}>
          Your ideas. Your style. Your notebook.
        </span>
      </div>

      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          width: "280px",
          height: "280px",
          border: "1px solid rgba(190, 151, 82, .22)",
          borderRadius: "50%",
          left: "-150px",
          top: "-180px",
        }}
      />
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          width: "340px",
          height: "340px",
          border: "1px solid rgba(217, 37, 43, .10)",
          borderRadius: "50%",
          right: "-190px",
          bottom: "-230px",
        }}
      />
    </section>
  );
}
