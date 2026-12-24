import localFont from "next/font/local";
import Image from "next/image";

import top1 from "../../../assets/Images/Top1.svg";
import top2 from "../../../assets/Images/Top2.svg";
import top3 from "../../../assets/Images/Top3.svg";
import top from "../../../assets/Images/Top4.svg";

import styles from "./TopPicks.module.css";

const headingFont = localFont({
  src: "../../../assets/fonts/black-han-sans.ttf",
  display: "swap",
  weight: "400",
});

const topPicks = [
  {
    id: 1,
    image: top1,
    alt: "Anime collectible figure on rocky base",
  },
  {
    id: 2,
    image: top2,
    alt: "White racing car with open doors",
  },
  {
    id: 3,
    image: top3,
    alt: "BWT Alpine F1 team drivers and car",
  },
  {
    id: 4,
    image: top,
    alt: "Spider-Man collectible figurines",
  },
];

export default function TopPicks() {
  return (
    <section
      className={`${styles.section} ${headingFont.className}`}
      aria-labelledby="top-picks-title"
    >
      <div className={styles.container}>
        <h2 id="top-picks-title" className={styles.title}>
          TOP PICKS
        </h2>

        <ol className={styles.picksGrid} role="list">
          {topPicks.map((product) => (
            <li className={styles.pickItem} key={product.id}>
              <span className={styles.rank} aria-hidden="true">
                {product.id}
              </span>
              <div className={styles.productImageWrapper}>
                <Image
                  src={product.image}
                  alt={product.alt}
                  fill
                  sizes="(max-width: 640px) 32vw, (max-width: 1440px) 15vw, 216px"
                  unoptimized
                  className={styles.productImage}
                />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
