"use client";

import Image from "next/image";
import { useState } from "react";
import { products } from "./site-data";
import styles from "./HomeProductsSection.module.css";

const WHATSAPP_NUMBER = "919981543499";

export default function HomeProductsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const product = products[activeIndex];
  const imagePath = `/product${activeIndex + 1}.png`;
  const message = `Hello, I am interested in ${product.title}. Please share the pricing and details.`;
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  const changeProduct = (direction: number) => {
    setActiveIndex(
      (current) => (current + direction + products.length) % products.length,
    );
  };

  return (
    <section className={styles.section} id="products">
      <div className={styles.container}>
        <header className={styles.heading}>
          <div>
            <span className={styles.eyebrow}>OUR COLLECTION</span>
            <h2>Stationery for every idea.</h2>
            <p>
              Thoughtfully crafted essentials for study, work, gifting and
              everyday writing.
            </p>
          </div>
          <div className={styles.counter}>
            <strong>{String(activeIndex + 1).padStart(2, "0")}</strong>
            <span>/ {String(products.length).padStart(2, "0")}</span>
          </div>
        </header>

        <div className={styles.productLayout} aria-live="polite">
          <div className={styles.gallery}>
            <div className={styles.mainImage}>
              <Image
                key={imagePath}
                src={imagePath}
                alt={product.title}
                fill
                priority={activeIndex === 0}
                sizes="(max-width: 800px) 100vw, 54vw"
                className={styles.productImage}
              />
            </div>
            <div className={styles.thumbnailRail} aria-label="Select a product">
              {products.map((item, index) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className={`${styles.thumbnail} ${index === activeIndex ? styles.activeThumbnail : ""}`}
                  aria-label={`View ${item.title}`}
                  aria-pressed={index === activeIndex}
                >
                  <Image
                    src={`/product${index + 1}.png`}
                    alt=""
                    fill
                    sizes="88px"
                    className={styles.thumbnailImage}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className={styles.productInfo}>
            <span className={styles.category}>{product.category}</span>
            <h3>{product.title}</h3>
            <p className={styles.description}>{product.description}</p>
            <div className={styles.rule} />
            <p className={styles.supportingText}>
              Made with care and attention to detail. Ask our team about
              available sizes, customisation options and bulk orders.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.pricingButton}
            >
              <span>ASK FOR PRICING</span>
              <span aria-hidden="true">↗</span>
            </a>
            <div className={styles.navigation}>
              <div className={styles.navigationButtons}>
                <button
                  type="button"
                  onClick={() => changeProduct(-1)}
                  aria-label="Previous product"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => changeProduct(1)}
                  aria-label="Next product"
                >
                  →
                </button>
              </div>
              <span>EXPLORE OUR COLLECTION</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
