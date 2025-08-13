"use client";

import { MessageWithSender } from "@/types/messaging";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from "date-fns";

interface MessageBubbleProps {
  message: MessageWithSender;
  isCurrentUser: boolean;
}

export function MessageBubble({ message, isCurrentUser }: MessageBubbleProps) {
  return (
    <div
      className={`flex ${isCurrentUser ? "justify-end" : "justify-start"} mb-4`}
    >
      {!isCurrentUser && (
        <Avatar className="h-8 w-8 mr-2">
          <AvatarImage src={message.sender.image || undefined} />
          <AvatarFallback>
            {message.sender.name?.[0]?.toUpperCase() || "U"}
          </AvatarFallback>
        </Avatar>
      )}
      <div
        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
          isCurrentUser
            ? "bg-blue-500 text-white rounded-br-none"
            : "bg-gray-100 dark:bg-gray-700 rounded-bl-none"
        }`}
      >
        <p>{message.content}</p>
        <p
          className={`text-xs mt-1 ${
            isCurrentUser ? "text-blue-100" : "text-gray-500"
          }`}
        >
          {format(new Date(message.createdAt), "h:mm a")}
        </p>
      </div>
    </div>
  );
}
