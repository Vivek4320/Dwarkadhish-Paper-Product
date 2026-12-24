"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./HomeCarousel.module.css";

const slides = [
  {
    title: "Covers Made for Every Story",
    instruction: "Classic, Nature, and Birthday books made uniquely yours.",
    image: "/carousel image/product-showcase1.png",
    alt: "Dwarkadhish collection of notebooks, bill books, calendars and stationery",
    fit: "contain",
  },
  {
    title: "Design Your Book in Minutes",
    instruction: "Pick a template, preview in 3D, and order with ease.",
    image: "/carousel image/product-showcase2.png",
    alt: "Custom notebook cover design",
    fit: "contain",
  },
  {
    title: "Crafted for Every Workspace",
    instruction: "Quality stationery and branding, crafted with care.",
    image: "/carousel image/product-showcase3.png",
    alt: "Notebook cover design",
    fit: "contain",
  },
];

const LEAVE_MS = 350;
const SLIDE_MS = 6500;
const LETTER_STEP = 0.07;

/** Headline split into words and letters so each letter can drop in. */
function Headline({ text }: { text: string }) {
  let index = 0;
  return (
    <h1 aria-label={text}>
      {text.split(" ").map((word, wordIndex) => (
        <span key={wordIndex} aria-hidden="true">
          {wordIndex > 0 && " "}
          <span className={styles.word}>
            {word.split("").map((letter) => (
              <span
                key={index}
                className={styles.letter}
                style={{ animationDelay: `${0.25 + index++ * LETTER_STEP}s` }}
              >
                {letter}
              </span>
            ))}
          </span>
        </span>
      ))}
    </h1>
  );
}

export default function HomeCarousel() {
  const [active, setActive] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [paused, setPaused] = useState(false);
  const leaveTimer = useRef<number | undefined>(undefined);

  // Fade the old slide's text out, then swap to the new slide.
  const changeTo = useCallback((index: number) => {
    window.clearTimeout(leaveTimer.current);
    setLeaving(true);
    leaveTimer.current = window.setTimeout(() => {
      setActive(((index % slides.length) + slides.length) % slides.length);
      setLeaving(false);
    }, LEAVE_MS);
  }, []);

  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => changeTo(active + 1), SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [paused, active, changeTo]);

  const goTo = (index: number) => changeTo(index);
  const slide = slides[active];

  return (
    <section
      className={styles.hero}
      aria-label="Dwarkadhish Paper Products banners"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setPaused(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setPaused(false);
      }}
      onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible")) setPaused(true);
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setPaused(false);
      }}
    >
      {slides.map((item, index) => (
        <div
          key={item.title}
          className={`${styles.bg} ${styles["bg" + index]}`}
          style={{ opacity: index === active ? 1 : 0 }}
          aria-hidden="true"
        />
      ))}

      <div
        className={`${styles.copy} ${leaving ? styles.leaving : ""}`}
        key={slide.title}
      >
        <Headline text={slide.title} />
        <p
          style={{
            animationDelay: `${0.25 + slide.title.length * LETTER_STEP}s`,
          }}
        >
          {slide.instruction}
        </p>
      </div>

      <div className={styles.bannerStage} key={slide.image}>
        <Image
          src={slide.image}
          alt={slide.alt}
          fill
          priority={active === 0}
          quality={100}
          sizes="(max-width: 760px) 100vw, 92vw"
          className={styles.bannerImage}
        />
      </div>

      {/*
        Desktop: the arrows sit on the sides of the banner and the dots at the
        bottom centre. Phones: all three share one row at the bottom
        (arrow, dots, arrow) so nothing covers the banner image.
      */}
      <div className={styles.controls}>
        <button
          type="button"
          className={`${styles.arrow} ${styles.arrowPrev}`}
          onClick={() => goTo(active - 1)}
          aria-label="Previous banner"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>

        <div className={styles.dots} aria-label="Choose hero banner">
          {slides.map((item, index) => (
            <button
              key={item.title}
              type="button"
              className={index === active ? styles.activeDot : styles.dot}
              aria-label={"Show banner " + (index + 1)}
              aria-current={index === active ? "true" : undefined}
              onClick={() => goTo(index)}
            />
          ))}
        </div>

        <button
          type="button"
          className={`${styles.arrow} ${styles.arrowNext}`}
          onClick={() => goTo(active + 1)}
          aria-label="Next banner"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </section>
  );
}
