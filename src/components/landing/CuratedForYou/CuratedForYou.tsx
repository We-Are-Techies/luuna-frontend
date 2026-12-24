"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { getS3AssetUrl } from "@/config";

import curates from "../../../assets/Images/curated.svg";
import moon from "../../../assets/Images/Moon.svg";
import moontext from "../../../assets/Images/MoonText.svg";
import text from "../../../assets/Images/textCurated.svg";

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
        <div className={`${styles.characterWrapper} ${styles.leftWrapper}`}>
          <div className={styles.characterFloat}>
            <img
              src={getS3AssetUrl("assets/Curated-img/nami 1.png")}
              alt="Nami"
              className={styles.characterImg}
              loading="eager"
              onError={(event) => {
                const target = event.currentTarget;
                if (!target.dataset.triedFallback) {
                  target.dataset.triedFallback = "true";
                  target.src = getS3AssetUrl("assets/Curated/nami 1.png");
                }
              }}
            />
          </div>
        </div>

        <div className={`${styles.characterWrapper} ${styles.centerWrapper}`}>
          <div className={styles.characterFloat}>
            <img
              src={getS3AssetUrl("assets/Curated-img/zoro 1.png")}
              alt="Zoro"
              className={styles.characterImg}
              loading="eager"
              onError={(event) => {
                const target = event.currentTarget;
                if (!target.dataset.triedFallback) {
                  target.dataset.triedFallback = "true";
                  target.src = getS3AssetUrl("assets/Curated/zoro 1.png");
                }
              }}
            />
          </div>
        </div>

        <div className={`${styles.characterWrapper} ${styles.rightWrapper}`}>
          <div className={styles.characterFloat}>
            <img
              src={getS3AssetUrl("assets/Curated-img/luffy png 1.png")}
              alt="Luffy"
              className={styles.characterImg}
              loading="eager"
              onError={(event) => {
                const target = event.currentTarget;
                if (!target.dataset.triedFallback) {
                  target.dataset.triedFallback = "true";
                  target.src = getS3AssetUrl("assets/Curated/luffy png 1.png");
                }
              }}
            />
          </div>
        </div>

        <div className={styles.topBubble}>
          <Image
            src={curates}
            alt=""
            fill
            sizes="(max-width: 560px) 65vw, 38vw"
            unoptimized
            className={styles.topBubbleImage}
          />
          <Image
            src={text}
            alt="CURATED?"
            width={288}
            height={51}
            unoptimized
            className={styles.topBubbleText}
            id="curated-title"
          />
        </div>

        <div className={styles.storyBubble}>
          <Image
            src={moon}
            alt=""
            fill
            sizes="(max-width: 560px) 30vw, 29vw"
            unoptimized
            className={styles.storyBubbleImage}
          />
          <Image
            src={moontext}
            alt="The best loot all in one box, Captain!"
            width={298}
            height={76}
            unoptimized
            className={styles.storyBubbleText}
          />
        </div>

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
