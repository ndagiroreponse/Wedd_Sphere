"use client";

import { motion } from "framer-motion";
import { Star, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";

interface ReviewItemProps {
  rating: number;
  comment: string;
  author: {
    name: string;
    avatar?: string;
    date: string;
  };
  response?: string;
  showResponseButton?: boolean;
  onRespond?: (response: string) => Promise<void>;
}

export const ReviewItem = ({
  rating,
  comment,
  author,
  response,
  showResponseButton = false,
  onRespond,
}: ReviewItemProps) => {
  const handleRespond = async () => {
    if (onRespond) {
      const responseText = prompt("Enter your response:");
      if (responseText) {
        await onRespond(responseText);
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="border-b border-gray-200 dark:border-gray-700 py-6"
    >
      <div className="flex items-start">
        <Avatar className="h-10 w-10">
          <AvatarImage src={author.avatar} />
          <AvatarFallback>
            <User className="h-5 w-5" />
          </AvatarFallback>
        </Avatar>
        <div className="ml-4 flex-1">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                {author.name}
              </h4>
              <div className="flex items-center mt-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < rating
                        ? "text-yellow-500 fill-yellow-500"
                        : "text-gray-300 dark:text-gray-500"
                    }`}
                  />
                ))}
              </div>
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {author.date}
            </span>
          </div>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            {comment}
          </p>

          {response && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-4 pl-4 border-l-2 border-blue-500 dark:border-blue-400"
            >
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                Vendor Response
              </p>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                {response}
              </p>
            </motion.div>
          )}

          {showResponseButton && !response && (
            <div className="mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRespond}
                className="text-sm"
              >
                Respond to Review
              </Button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
