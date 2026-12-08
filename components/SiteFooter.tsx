import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-main">
        <div className="footer-brand" id="about">
          <div className="footer-brand-row">
            <img
              src="/Logo.png"
              alt="Dwarkadhish Paper Products"
              className="footer-mark-placeholder"
            />
            <div className="footer-brand-copy">
              <h2>DWARKADHISH PAPER PRODUCTS</h2>
              <span>Give more than expected.</span>
            </div>
          </div>
          <p>
            Thoughtfully made paper products for schools, offices, businesses
            and everyday ideas. Quality, trust and dependable service in every
            order.
          </p>
          <div className="footer-location">
            <span aria-hidden="true">⌖</span>
            <span>Jamnagar, Gujarat, India</span>
          </div>
        </div>

        <div className="footer-column">
          <h3>EXPLORE</h3>
          <Link href="/">Home</Link>
          <Link href="/products">Our Products</Link>
          <Link href="/customize-book">Customize Book</Link>
          <Link href="/about">About Us</Link>
        </div>

        <div className="footer-column">
          <h3>HELP & SUPPORT</h3>
          <Link href="/contact">Contact Us</Link>
          <Link href="/contact">Bulk Enquiries</Link>
          <Link href="/contact">Custom Orders</Link>
          <Link href="/contact">Frequently Asked Questions</Link>
        </div>

        <div className="footer-column footer-contact">
          <h3>LET’S CONNECT</h3>
          <p>
            Have a requirement or a custom idea? We’d be happy to hear from you.
          </p>
          <a href="mailto:info@dwarkadhishpaper.in" className="footer-email">
            info@dwarkadhishpaper.in <span aria-hidden="true">↗</span>
          </a>
          <Link href="/contact" className="footer-contact-link">
            Get in touch <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      <div className="footer-legal">
        <nav aria-label="Legal">
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/cookie-policy">Cookie Policy</Link>
          <Link href="/terms-and-conditions">Terms & Conditions</Link>
          <Link href="/return-refund-policy">Return & Refund</Link>
          <Link href="/shipping-policy">Shipping Policy</Link>
          <a href="/cookie-policy#preferences">Cookie Preferences</a>
        </nav>
      </div>

      <div className="footer-bottom">
        <span>© 2026 Dwarkadhish Paper Products. All rights reserved.</span>
        <strong>
          QUALITY <i>·</i> TRUST <i>·</i> MADE WITH CARE
        </strong>
      </div>
    </footer>
  );
}
