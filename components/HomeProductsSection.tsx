"use client";

import Image from "next/image";
import { useState } from "react";
import { products } from "./site-data";

const WHATSAPP_NUMBER = "919981543499";

export default function HomeProductsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const product = products[activeIndex];
  const imagePath = `/product${activeIndex + 1}.png`;
  const message = `Hello, I am interested in ${product.title}. Please share the pricing and details.`;
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  const showPrevious = () =>
    setActiveIndex(
      (current) => (current - 1 + products.length) % products.length,
    );
  const showNext = () =>
    setActiveIndex((current) => (current + 1) % products.length);

  return (
    <section className="products-section collection-showcase" id="products">
      <div className="section-container">
        <div className="collection-heading">
          <div>
            <p className="section-eyebrow">OUR COLLECTION</p>
            <h2>Stationery for every idea.</h2>
            <p className="section-subtitle">
              Thoughtfully crafted essentials for study, work, gifting and
              everyday writing.
            </p>
          </div>
          <span className="collection-count">
            {String(activeIndex + 1).padStart(2, "0")} <i>/</i>{" "}
            {String(products.length).padStart(2, "0")}
          </span>
        </div>

        <article className="collection-feature" aria-live="polite">
          <div className="collection-visual">
            <div className={`collection-main-image ${product.artClass}`}>
              <span className="collection-image-accent" />
              <Image
                key={imagePath}
                src={imagePath}
                alt={product.title}
                fill
                priority
                sizes="(max-width: 760px) 100vw, 50vw"
                className="collection-product-image"
              />
            </div>
            <div
              className="collection-thumbnails"
              aria-label="Choose a product"
            >
              {products.map((item, index) => (
                <button
                  key={item.title}
                  type="button"
                  className={`collection-thumbnail ${activeIndex === index ? "is-active" : ""}`}
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show ${item.title}`}
                  aria-pressed={activeIndex === index}
                >
                  <Image
                    src={`/product${index + 1}.png`}
                    alt=""
                    fill
                    sizes="90px"
                    className="collection-thumbnail-image"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="collection-details">
            <p className="collection-kicker">{product.category}</p>
            <h3>{product.title}</h3>
            <p className="collection-description">{product.description}</p>
            <p className="collection-detail-note">
              Made with care and attention to detail. Ask our team about
              available sizes, customisation options and bulk orders.
            </p>
            <a
              className="collection-pricing-link"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Ask for pricing for ${product.title} on WhatsApp`}
            >
              <span>ASK FOR PRICING</span>
              <span aria-hidden="true">↗</span>
            </a>
            <div className="collection-controls">
              <button
                type="button"
                onClick={showPrevious}
                aria-label="Previous product"
              >
                ←
              </button>
              <button
                type="button"
                onClick={showNext}
                aria-label="Next product"
              >
                →
              </button>
              <span>EXPLORE THE COLLECTION</span>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
