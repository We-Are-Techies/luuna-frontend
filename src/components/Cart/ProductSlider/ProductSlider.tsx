"use client";

import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import styles from "./ProductSlider.module.css";

interface ProductSliderProps {
  title: string;
  children: ReactNode;
}

export default function ProductSlider({ title, children }: ProductSliderProps) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const syncScrollState = useCallback(() => {
    const el = sliderRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;
    syncScrollState();
    const observer = new ResizeObserver(syncScrollState);
    observer.observe(el);
    return () => observer.disconnect();
  }, [children, syncScrollState]);

  const scrollByStep = (direction: -1 | 1) => {
    const el = sliderRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>(
      '[data-cart-slider-card="true"]',
    );
    const gap = Number.parseFloat(window.getComputedStyle(el).columnGap) || 0;
    const step = firstCard
      ? Math.round(firstCard.getBoundingClientRect().width + gap)
      : el.clientWidth;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? "auto"
      : "smooth";
    el.scrollBy({
      left: direction * step,
      behavior,
    });
  };

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2>{title}</h2>
      </div>

      <div className={styles.sliderContainer}>
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.previousButton}
            onClick={() => scrollByStep(-1)}
            disabled={!canScrollLeft}
            aria-label={`Previous ${title.toLowerCase()} products`}
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            className={styles.nextButton}
            onClick={() => scrollByStep(1)}
            disabled={!canScrollRight}
            aria-label={`Next ${title.toLowerCase()} products`}
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div
          ref={sliderRef}
          className={styles.slider}
          onScroll={syncScrollState}
        >
          {children}
        </div>
      </div>
    </section>
  );
}
