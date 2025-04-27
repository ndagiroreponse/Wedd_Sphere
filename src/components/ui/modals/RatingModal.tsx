"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Loader, Star } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

interface RatingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (rating: number, comment: string) => void;
  loading?: boolean;
  initialRating?: number;
  initialComment?: string;
}

export function RatingModal({
  isOpen,
  onClose,
  onSubmit,
  loading,
  initialRating,
  initialComment,
}: RatingModalProps) {
  const [rating, setRating] = useState(initialRating || 0);
  const [comment, setComment] = useState(initialComment || "");
  const [hoverRating, setHoverRating] = useState(0);

  const handleSubmit = () => {
    onSubmit(rating, comment);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Rate Your Experience">
      <div className="space-y-6">
        <div className="flex justify-center">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className="p-1"
            >
              <Star
                className={`h-8 w-8 ${
                  (hoverRating || rating) >= star
                    ? "text-yellow-500 fill-yellow-500"
                    : "text-gray-300"
                }`}
              />
            </button>
          ))}
        </div>

        <div>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience (optional)"
            className="min-h-[100px]"
          />
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={loading || rating === 0}
            loading={loading}
            className="bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 focus:ring-offset-blue-200 focus:ring-2 focus:ring-offset-2 rounded-md shadow-sm px-4 py-2 shadow-black"
          >
            Submit Review
            {loading && <Loader className="ml-2 w-12 h-12 animate-spin" />}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
