"use client";

import { useEffect, useRef } from "react";
import { useMessages } from "@/hooks/useMessages";
import { MessageInput } from "./MessageInput";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserData } from "@/types/user";
import { MessageBubble } from "./MessageBubble";
import { MessageWithSender } from "@/types/messaging";

interface ConversationViewProps {
  initialMessages: MessageWithSender[];
  currentUser: UserData;
  otherUser: UserData;
  bookingId?: string;
}

export function ConversationView({
  initialMessages,
  currentUser,
  otherUser,
  bookingId,
}: ConversationViewProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { messages, typingUsers } = useMessages(
    initialMessages,
    currentUser.id
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b flex items-center space-x-3">
        <Avatar>
          <AvatarImage src={otherUser.image || undefined} />
          <AvatarFallback>
            {otherUser.name?.charAt(0).toUpperCase() || "U"}
          </AvatarFallback>
        </Avatar>
        <div>
          <h3 className="font-medium">{otherUser.name}</h3>
          <p className="text-sm text-gray-500">
            {typingUsers.includes(otherUser.id) ? "Typing..." : "Online"}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isCurrentUser={message.senderId === currentUser.id}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      <MessageInput
        receiverId={otherUser.id}
        bookingId={bookingId}
        onSend={() => {}}
      />
    </div>
  );
}
