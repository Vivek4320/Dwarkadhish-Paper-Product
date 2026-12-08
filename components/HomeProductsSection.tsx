"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { products } from "./site-data";
import styles from "./HomeProductsSection.module.css";

const WHATSAPP_NUMBER = "919981543499";

export default function HomeProductsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const product = products[activeIndex];

  useEffect(() => {
    if (products.length < 2) return;

    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % products.length);
    }, 4000);

    return () => window.clearInterval(intervalId);
  }, []);

  const imagePath = `/product${activeIndex + 1}.png`;
  const whatsappMessage = `Hello, I would like to know the pricing for ${product.title}. Please share the details.`;
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

  const move = (direction: number) =>
    setActiveIndex(
      (current) => (current + direction + products.length) % products.length,
    );

  return (
    <section
      className={styles.section}
      id="products"
      aria-label="Our collection"
    >
      <div className={styles.watermark} aria-hidden="true">
        DWARKADHISH
      </div>
      <div className={styles.inner} aria-live="polite">
        <div className={styles.visualColumn}>
          <span className={styles.visualTag}>THE PAPER EDITION</span>
          <span className={styles.visualIndex}>
            {String(activeIndex + 1).padStart(2, "0")}
            <i> / {String(products.length).padStart(2, "0")}</i>
          </span>
          <div className={styles.heroProduct} key={activeIndex}>
            <Image
              key={imagePath}
              src={imagePath}
              alt={product.title}
              fill
              priority={activeIndex === 0}
              sizes="(max-width: 760px) 88vw, 43vw"
              className={styles.heroImage}
            />
          </div>
          <span className={styles.visualCaption}>CRAFTED FOR EVERY IDEA</span>
          <span className={styles.visualOrbit} aria-hidden="true" />
        </div>

        <div className={styles.contentColumn}>
          <div className={styles.copy}>
            <p className={styles.intro}>Thoughtfully made for every idea</p>
            <p className={styles.eyebrow}>OUR COLLECTION</p>
            <h2>Discover Our Latest Collection</h2>
            <p className={styles.description}>
              Explore our collection of thoughtfully designed notebooks and
              stationery, made for learning, creativity, business and everyday
              writing.
            </p>
            <div className={styles.activeProduct} key={activeIndex}>
              <span>{product.category}</span>
              <h3>{product.title}</h3>
              <p>{product.description}</p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.pricingLink}
              >
                <span>ASK FOR PRICING</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          <div className={styles.controls}>
            <span className={styles.counter}>
              {String(activeIndex + 1).padStart(2, "0")}{" "}
              <i>/ {String(products.length).padStart(2, "0")}</i>
            </span>
            <div className={styles.arrows}>
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label="Previous product"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                aria-label="Next product"
              >
                ›
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
