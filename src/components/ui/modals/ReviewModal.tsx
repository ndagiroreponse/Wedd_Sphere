"use client";

import { Modal } from "@/components/ui/modal";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star } from "lucide-react";
import { ReviewWithRelations } from "@/types";
import { Button } from "@/components/ui/button";

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  review: ReviewWithRelations;
  onEdit?: () => void;
  onDelete?: () => void;
  isOwner?: boolean;
}

export function ReviewModal({
  isOpen,
  onClose,
  review,
  onEdit,
  onDelete,
  isOwner = false,
}: ReviewModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Customer Review">
      <div className="space-y-6">
        <div className="flex items-start space-x-4">
          <Avatar>
            <AvatarImage
              src={review.user.image || undefined}
              alt={review.user.name || "User"}
            />
            <AvatarFallback>
              {review.user.name?.[0]?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-medium">{review.user.name}</h4>
                <div className="flex items-center mt-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < review.rating
                          ? "text-yellow-500 fill-yellow-500"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <span className="text-sm text-gray-500">
                {new Date(review.createdAt).toLocaleDateString()}
              </span>
            </div>
            <p className="mt-3 text-gray-700">{review.comment}</p>

            {review.response && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <h5 className="font-medium text-gray-900">Vendor Response</h5>
                <p className="mt-1 text-gray-700">{review.response}</p>
              </div>
            )}
          </div>
        </div>

        {isOwner && (
          <div className="flex justify-end space-x-3 pt-4">
            {onEdit && (
              <Button variant="outline" onClick={onEdit}>
                Edit Review
              </Button>
            )}
            {onDelete && (
              <Button variant="destructive" onClick={onDelete}>
                Delete Review
              </Button>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
