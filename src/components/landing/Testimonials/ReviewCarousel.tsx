"use client";

import { type ReactNode, useEffect, useState } from "react";
import { ChevronRight, Pause, Play } from "lucide-react";

import styles from "./Testmonials.module.css";

export function ReviewCarousel({
  children,
  interactive = true,
}: {
  children: ReactNode[];
  interactive?: boolean;
}) {
  const count = children.length;
  const [start, setStart] = useState(0);
  const [moving, setMoving] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!interactive || count < 2 || moving || paused || hovered || reduced)
      return;
    const timer = setTimeout(() => setMoving(true), 5000);
    return () => clearTimeout(timer);
  }, [count, interactive, moving, paused, hovered, reduced, start]);

  function advance() {
    setStart((index) => (index + 1) % count);
    setMoving(false);
  }

  const offset = start % count;
  const ordered = [...children.slice(offset), ...children.slice(0, offset)];
  return (
    <div
      className={styles.carousel}
      data-count={count}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={(event) => {
        if (event.target.matches(":focus-visible")) setPaused(true);
      }}
    >
      <div
        className={
          moving ? styles.reviewGroup + " " + styles.moving : styles.reviewGroup
        }
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) advance();
        }}
      >
        {ordered.map((card, i) => (
          <div className={styles.slide} key={(offset + i) % count}>
            {card}
          </div>
        ))}
        {/* Only needed while the first card exits a full row. */}
        {moving && count <= 3 && (
          <div className={styles.slide} aria-hidden="true">
            {ordered[0]}
          </div>
        )}
      </div>
      {interactive && count > 1 && (
        <div className={styles.controls}>
          {!reduced && (
            <button
              type="button"
              aria-label={paused ? "Resume reviews" : "Pause reviews"}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
          <button
            type="button"
            aria-label="Next review"
            onClick={() => {
              if (!moving) {
                if (reduced) advance();
                else setMoving(true);
              }
            }}
          >
            <ChevronRight size={19} />
          </button>
        </div>
      )}
    </div>
  );
}
