import Image from "next/image";

import { env } from "@/config/env";

import { ReviewCarousel } from "./ReviewCarousel";

import styles from "./Testmonials.module.css";

type Testimonial = {
  name: string;
  rating: number;
  review: string;
};

const fallbackTestimonials = Array.from({ length: 3 }, () => ({
  name: "M. Harshini",
  rating: 5,
  review:
    "Luuna's products are amazing! The quality is top-notch, and the designs are so unique and fun!",
}));

function isTestimonial(item: unknown): item is Testimonial {
  if (typeof item !== "object" || item === null) return false;
  const review = item as Record<string, unknown>;
  return (
    typeof review.name === "string" &&
    Boolean(review.name.trim()) &&
    typeof review.review === "string" &&
    Boolean(review.review.trim()) &&
    typeof review.rating === "number" &&
    Number.isInteger(review.rating) &&
    review.rating >= 1 &&
    review.rating <= 5
  );
}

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
  let reviewCards: Testimonial[] = [];
  try {
    const response = await fetch(
      env.apiBaseUrl.replace(/\/+$/, "") + "/user-reviews/testimonials",
      { cache: "no-store", signal: AbortSignal.timeout(3500) },
    );
    if (!response.ok) {
      console.error("Failed to load customer testimonials", response.status);
    } else {
      const { data } = await response.json();
      if (Array.isArray(data)) {
        reviewCards = data.filter(isTestimonial);
      }
    }
  } catch (error) {
    console.error("Failed to load customer testimonials", error);
  }

  const visibleReviews = reviewCards.length
    ? reviewCards
    : fallbackTestimonials;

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

      <ReviewCarousel interactive={reviewCards.length > 0}>
        {visibleReviews.map((item, index) => (
          <article className={styles.card} key={`${item.name}-${index}`}>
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
      </ReviewCarousel>
    </section>
  );
}
