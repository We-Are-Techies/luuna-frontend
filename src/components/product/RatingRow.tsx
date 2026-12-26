import { Star } from "lucide-react";

interface RatingRowProps {
  rating: number;
  reviewCount: number;
}

export default function RatingRow({ rating, reviewCount }: RatingRowProps) {
  const safeRating = Math.max(
    0,
    Math.min(5, Number.isFinite(rating) ? rating : 0),
  );
  const roundedRating = Math.round(safeRating);
  const safeReviewCount = Math.max(0, Math.trunc(reviewCount));
  const reviewLabel = `(${safeReviewCount.toLocaleString()} ${
    safeReviewCount === 1 ? "Review" : "Reviews"
  })`;

  return (
    <div
      role="group"
      aria-label={`Rated ${safeRating} out of 5 from ${safeReviewCount.toLocaleString()} ${
        safeReviewCount === 1 ? "review" : "reviews"
      }`}
      className="flex items-center gap-2 text-xs sm:text-sm"
    >
      <span className="flex items-center" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <Star
            key={index}
            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
              index < roundedRating
                ? "fill-amber-400 text-amber-400"
                : "text-gray-600"
            }`}
          />
        ))}
      </span>
      <span className="text-gray-300">{reviewLabel}</span>
    </div>
  );
}
