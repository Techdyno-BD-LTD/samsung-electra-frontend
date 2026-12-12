import { FaStar, FaStarHalfAlt } from "react-icons/fa";

/** Five stars filled from the real rating, to the nearest half. */
export default function RatingStars({ rating, className = "h-3 w-3" }: { rating?: number | null; className?: string }) {
  const value = Math.round((Number(rating) || 0) * 2) / 2;
  return (
    <>
      {[1, 2, 3, 4, 5].map((star) =>
        value === star - 0.5 ? (
          <FaStarHalfAlt key={star} className={className} />
        ) : (
          <FaStar key={star} className={`${className}${value >= star ? "" : " text-slate-300"}`} />
        )
      )}
    </>
  );
}
