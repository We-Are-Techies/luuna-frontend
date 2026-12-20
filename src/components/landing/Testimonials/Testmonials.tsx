import Image from "next/image";

import { env } from "@/config/env";

import styles from "./Testmonials.module.css";

type Testimonial = {
  name: string;
  rating: number;
  review: string;
};

function StarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="#ff6e14"
      className={styles.starIcon}
      aria-hidden="true"
    >
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}

export default async function Testimonials() {
  let reviewCards: Testimonial[];
  try {
    const response = await fetch(
      env.apiBaseUrl.replace(/\/+$/, "") + "/user-reviews/testimonials",
      { cache: "no-store", signal: AbortSignal.timeout(3500) },
    );
    if (!response.ok) return null;
    const { data } = await response.json();
    if (!Array.isArray(data)) return null;
    reviewCards = data
      .filter(
        (item) =>
          typeof item?.name === "string" &&
          item.name.trim() &&
          typeof item.review === "string" &&
          item.review.trim() &&
          Number.isInteger(item.rating) &&
          item.rating >= 1 &&
          item.rating <= 5,
      )
      .slice(0, 3);
  } catch {
    return null;
  }
  if (!reviewCards.length) return null;
  return (
    <section className={styles.testimonials} aria-label="Customer reviews">
      <div className={styles.centerArtWrapper} aria-hidden="true">
        <Image
          src="/images/testimonials-art.png"
          alt=""
          fill
          sizes="100vw"
          className={styles.centerArt}
        />
        <div className={styles.artOverlay} />
      </div>

      <div className={styles.reviewGroup}>
        {reviewCards.map((item) => (
          <article className={styles.card} key={item.review}>
            <div
              className={styles.stars}
              role="img"
              aria-label={`${item.rating} out of 5 stars`}
            >
              {Array.from({ length: item.rating }).map((_, i) => (
                <StarIcon key={i} />
              ))}
            </div>
            <blockquote className={styles.reviewText}>{item.review}</blockquote>
            <p className={styles.authorName}>{item.name}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
