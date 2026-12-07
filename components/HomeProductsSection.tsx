import Image from "next/image";
import { products } from "./site-data";

const WHATSAPP_NUMBER = "919981543499";

export default function HomeProductsSection() {
  return (
    <section className="products-section" id="products">
      <div className="section-container">
        <p className="section-eyebrow">OUR COLLECTION</p>
        <h2>Stationery for every idea.</h2>
        <p className="section-subtitle">
          A thoughtful range for study, work, gifting and everyday writing.
        </p>

        <div className="product-grid">
          {products.map((product, index) => {
            const imagePath = `/product${index + 1}.png`;
            const message = `Hello, I am interested in ${product.title}. Please share the pricing and details.`;
            const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

            return (
              <article className="product-card" key={product.title}>
                <div
                  className={`product-art ${product.artClass} product-art-image`}
                >
                  <Image
                    src={imagePath}
                    alt={product.title}
                    fill
                    sizes="(max-width: 760px) 50vw, (max-width: 1100px) 33vw, 25vw"
                    className="product-collection-image"
                  />
                </div>
                <div className="product-copy">
                  <p className="product-category">{product.category}</p>
                  <h3>{product.title}</h3>
                  <p className="product-description">{product.description}</p>
                  <a
                    className="text-link"
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Ask for pricing for ${product.title} on WhatsApp`}
                  >
                    ASK FOR PRICING <span aria-hidden="true">→</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
