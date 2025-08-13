"use client";

import { AnimatePresence } from "framer-motion";
import { ReviewItem } from "@/components/reviews/review-item";
import { ReviewWithRelations } from "@/types";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";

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
  const [reviews, setReviews] = useState<ReviewWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        let url = "/api/vendor/reviews?";
        if (unansweredOnly) url += "unanswered=true&";
        if (minRating) url += `minRating=${minRating}&`;
        if (maxRating) url += `maxRating=${maxRating}&`;

        const response = await fetch(url);
        if (!response.ok) throw new Error("Failed to fetch reviews");
        const { data } = await response.json();
        setReviews(data);
      } catch (error) {
        toast({
          message:
            error instanceof Error ? error.message : "Failed to load reviews",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [unansweredOnly, minRating, maxRating, toast]);

  const handleRespond = async (reviewId: string, response: string) => {
    try {
      const res = await fetch("/api/vendor/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reviewId, response }),
      });

      if (!res.ok) throw new Error("Failed to submit response");

      setReviews((prev) =>
        prev.map((review) =>
          review.id === reviewId ? { ...review, response } : review
        )
      );

      toast({
        message: "Response submitted successfully",
        type: "success",
      });
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to submit response",
        type: "error",
      });
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((id) => (
          <div
            key={id}
            className="h-32 animate-pulse bg-gray-100 rounded-lg"
          ></div>
        ))}
      </div>
    );
  }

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
              name: review?.user?.name || "",
              avatar: review?.user?.image || undefined,
              date: new Date(review.createdAt).toLocaleDateString(),
            }}
            response={review.response ?? undefined}
            showResponseButton={unansweredOnly}
            onRespond={(response) => handleRespond(review.id, response)}
          />
        ))}
      </AnimatePresence>
      {filteredReviews.length === 0 && (
        <p className="text-center text-gray-500 py-8">No reviews found</p>
      )}
    </div>
  );
}
