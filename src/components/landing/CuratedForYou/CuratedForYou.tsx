"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { getS3AssetUrl } from "@/config";

import styles from "./CuratedForYou.module.css";

export default function CuratedForYou() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setHasEntered(true);
        observer.disconnect();
      },
      { threshold: 0.2 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="curated-title"
    >
      <div
        className={styles.banner}
        data-reveal={hasEntered ? "started" : undefined}
      >
        {/* Nami - Left Character */}
        <div className={`${styles.characterWrapper} ${styles.leftWrapper}`}>
          <div className={styles.characterFloat}>
            <img
              src={getS3AssetUrl("assets/Curated-img/nami 1.png")}
              alt="Nami"
              className={styles.characterImg}
              loading="eager"
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.dataset.triedFallback) {
                  target.dataset.triedFallback = "true";
                  target.src = getS3AssetUrl("assets/Curated/nami 1.png");
                }
              }}
            />
          </div>
        </div>

        {/* Zoro - Center Character */}
        <div className={`${styles.characterWrapper} ${styles.centerWrapper}`}>
          <div className={styles.characterFloat}>
            <img
              src={getS3AssetUrl("assets/Curated-img/zoro 1.png")}
              alt="Zoro"
              className={styles.characterImg}
              loading="eager"
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.dataset.triedFallback) {
                  target.dataset.triedFallback = "true";
                  target.src = getS3AssetUrl("assets/Curated/zoro 1.png");
                }
              }}
            />
          </div>
        </div>

        {/* Luffy - Right Character */}
        <div className={`${styles.characterWrapper} ${styles.rightWrapper}`}>
          <div className={styles.characterFloat}>
            <img
              src={getS3AssetUrl("assets/Curated-img/luffy png 1.png")}
              alt="Luffy"
              className={styles.characterImg}
              loading="eager"
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.dataset.triedFallback) {
                  target.dataset.triedFallback = "true";
                  target.src = getS3AssetUrl("assets/Curated/luffy png 1.png");
                }
              }}
            />
          </div>
        </div>

        {/* Message 1: CURATED ? (Populates right after characters land) */}
        <div className={styles.topBubble}>
          <h2 id="curated-title">CURATED ?</h2>
          <svg
            viewBox="0 0 374 113"
            className={styles.bubbleOutline}
            aria-hidden="true"
          >
            <path
              d="M55 1.5 H315 C347 1.5 372 22 372 49 C372 66 364 79 351 88 C344 93 356 105 368 111 C351 110 340 105 331 98 C328 95 325 97 319 97 H55 C25 97 1.5 76 1.5 49 C1.5 22 25 1.5 55 1.5 Z"
              strokeWidth="2.5"
            />
          </svg>
        </div>

        {/* Message 2: The best loot all in one box, Captain ! (1 sec after CURATED ?) */}
        <div className={styles.storyBubble}>
          <p>
            The best loot all in
            <br />
            one box, Captain !
          </p>
          <svg
            viewBox="0 0 287 127"
            className={styles.bubbleOutline}
            aria-hidden="true"
          >
            <path
              d="M42 17 H242 C267 17 285.5 41 285.5 71 C285.5 101 267 125 242 125 H44 C20 125 1.5 101 1.5 71 C1.5 54 8 39 18 28 C23 22 13 9 5 2 C17 3 25 8 33 16 C35 19 38 17 42 17 Z"
              strokeWidth="3"
            />
          </svg>
        </div>

        {/* Message 3: EXPLORE NOW! (1 sec after Message 2) */}
        <Link className={styles.cta} href="/products#new-arrivals">
          <span className={styles.ctaButton}>
            EXPLORE
            <br />
            NOW!
          </span>
          <svg
            viewBox="0 0 159 71"
            className={styles.bubbleOutline}
            aria-hidden="true"
          >
            <path
              d="M25 1 H133 C147 1 158 14 158 31 C158 48 147 61 133 61 H25 C23 61 21 60.5 19 61 C14 66 8 69 3 70 C7 65 10 60 11 55 C4 49 1 41 1 31 C1 14 12 1 25 1 Z"
              strokeWidth="1.75"
            />
          </svg>
        </Link>
      </div>
    </section>
  );
}
