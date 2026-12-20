import Image from "next/image";
import Link from "next/link";

import curated from "../../../assets/Images/curated.svg";

import styles from "./CuratedForYou.module.css";

export default function CuratedForYou() {
  return (
    <section className={styles.section} aria-label="Curated collection">
      <Link
        className={styles.banner}
        href="/products#new-arrivals"
        aria-label="Explore curated products"
      >
        <Image
          src={curated}
          alt="Curated? The best loot all in one box, Captain! Explore now."
          fill
          sizes="(max-width: 1280px) 100vw, 1280px"
          className={styles.bannerImage}
        />
      </Link>
    </section>
  );
}
