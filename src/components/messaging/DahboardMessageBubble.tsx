"use client";

import { motion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  content: string;
  isCurrentUser: boolean;
  timestamp: Date;
  user: {
    name: string;
    avatar?: string;
  };
  isRead: boolean;
}

export const DahboardMessageBubble = ({
  content,
  isCurrentUser,
  timestamp,
  user,
  isRead,
}: MessageBubbleProps) => {
  const formattedTime = new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "flex mb-4",
        isCurrentUser ? "justify-end" : "justify-start"
      )}
    >
      {!isCurrentUser && (
        <div className="flex-shrink-0 mr-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.avatar} />
            <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
        </div>
      )}
      <div
        className={cn(
          "max-w-xs lg:max-w-md px-4 py-2 rounded-lg",
          isCurrentUser
            ? "bg-blue-500 text-white rounded-br-none"
            : "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-none"
        )}
      >
        {!isCurrentUser && (
          <p className="text-xs font-medium mb-1">{user.name}</p>
        )}
        <p className="text-sm">{content}</p>
        <div
          className={cn(
            "flex items-center justify-end mt-1 text-xs",
            isCurrentUser ? "text-blue-100" : "text-gray-500 dark:text-gray-400"
          )}
        >
          {formattedTime}
          {isCurrentUser && (
            <span className="ml-1">
              {isRead ? (
                <span className="text-blue-300">✓✓</span>
              ) : (
                <span>✓</span>
              )}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
};
