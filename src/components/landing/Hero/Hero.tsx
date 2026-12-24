"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import Arrow from "../../../assets/Images/Arrow.svg";
import batman from "../../../assets/Images/Batman.svg";
import car from "../../../assets/Images/Car.svg";
import ironman from "../../../assets/Images/Ironman.svg";
import naroto from "../../../assets/Images/Naroto.svg";
import shop from "../../../assets/Images/Shop.svg";

import styles from "./Hero.module.css";
//import banners from "../../../assets/Images/Banners.svg";

const slides = [
  {
    title: "Naroto",
    image: naroto,
    alt: "Naroto collectible",
  },
  {
    title: "Iron Man",
    image: ironman,
    alt: "Iron Man collectible",
  },
  {
    title: "Batman",
    image: batman,
    alt: "Batman collectible",
  },
  {
    title: "Car",
    image: car,
    alt: "Car artwork from the Luuna collection",
    wide: true,
  },
];

export default function Hero() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [canScrollPrevious, setCanScrollPrevious] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateArrowVisibility = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const maxScroll = viewport.scrollWidth - viewport.clientWidth;
    setCanScrollPrevious(viewport.scrollLeft > 1);
    setCanScrollNext(maxScroll - viewport.scrollLeft > 1);
  };

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = viewport?.firstElementChild;
    if (!viewport || !track) return;

    const observer = new ResizeObserver(updateArrowVisibility);
    observer.observe(viewport);
    observer.observe(track);
    updateArrowVisibility();

    return () => observer.disconnect();
  }, []);

  const moveCarousel = (direction: -1 | 1) => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const firstSlide = viewport.querySelector<HTMLElement>("article");
    const track = viewport.querySelector<HTMLElement>("div");
    const slideWidth = firstSlide?.offsetWidth ?? viewport.clientWidth;
    const trackGap = track
      ? Number.parseFloat(getComputedStyle(track).columnGap) || 0
      : 0;

    viewport.scrollBy({
      left: direction * (slideWidth + trackGap),
      behavior: "smooth",
    });
  };

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <h1 id="hero-title" className={styles.visuallyHidden}>
        Collect your favorite legends
      </h1>

      <div
        className={styles.viewport}
        ref={viewportRef}
        role="region"
        aria-label="Featured collectibles"
        aria-roledescription="carousel"
        onScroll={updateArrowVisibility}
      >
        <div className={styles.track}>
          {slides.map((slide, index) => (
            <article
              className={`${styles.slide} ${slide.wide ? styles.wideSlide : ""}`}
              key={slide.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${slides.length}: ${slide.title}`}
            >
              <Image
                className={styles.photo}
                src={slide.image}
                alt={slide.alt}
                fill
                sizes={slide.wide ? "100vw" : "(max-width: 700px) 72vw, 31vw"}
                loading={index < 3 ? "eager" : "lazy"}
                unoptimized
              />
              <Link
                className={styles.shopButton}
                href="#new-arrivals"
                aria-label={`Shop ${slide.title}`}
              >
                <Image src={shop} alt="" width={90} height={39} unoptimized />
              </Link>
            </article>
          ))}
        </div>
      </div>

      {canScrollPrevious && (
        <button
          className={`${styles.arrow} ${styles.previous}`}
          type="button"
          aria-label="Previous featured collectibles"
          onClick={() => moveCarousel(-1)}
        >
          <Image src={Arrow} alt="" width={21} height={32} unoptimized />
        </button>
      )}

      {canScrollNext && (
        <button
          className={`${styles.arrow} ${styles.next}`}
          type="button"
          aria-label="Next featured collectibles"
          onClick={() => moveCarousel(1)}
        >
          <Image src={Arrow} alt="" width={21} height={32} unoptimized />
        </button>
      )}
    </section>
  );
}
