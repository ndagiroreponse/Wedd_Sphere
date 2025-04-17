"use client";

import { AnimatePresence } from "framer-motion";
import { ReviewItem } from "@/components/reviews/review-item";
import { ReviewWithRelations } from "@/types";

interface ReviewListProps {
  unansweredOnly?: boolean;
  minRating?: number;
  maxRating?: number;
}

export function ReviewList({
  unansweredOnly = false,
  minRating,
  maxRating,
}: ReviewListProps) {
  // Mock data - replace with real data fetching
  const reviews: ReviewWithRelations[] = [];

  const filteredReviews = reviews.filter((review) => {
    if (unansweredOnly && review.response) return false;
    if (minRating && review.rating < minRating) return false;
    if (maxRating && review.rating > maxRating) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <AnimatePresence>
        {filteredReviews.map((review) => (
          <ReviewItem
            key={review.id}
            rating={review.rating}
            comment={review.comment}
            author={{
              name: review.customer.user.name || "",
              avatar: review.customer.user.image || undefined,
              date: new Date(review.createdAt).toLocaleDateString(),
            }}
            response={review.response ?? undefined}
            showResponseButton={unansweredOnly}
            onRespond={() => console.log("Respond to review")}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
