"use client";

import { useEffect, useState } from "react";
import { MessageWithSender, TypingEvent } from "@/types/messaging";
import { pusherClient } from "@/lib/pusher";
import { useSession } from "next-auth/react";

export const useMessages = (
  initialMessages: MessageWithSender[],
  currentUserId: string
) => {
  const [messages, setMessages] =
    useState<MessageWithSender[]>(initialMessages);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const { data: session } = useSession();

  useEffect(() => {
    if (!session?.user?.id) return;

    const channel = pusherClient.subscribe(`chat-${currentUserId}`);
    const conversationChannel = pusherClient.subscribe(`user-${currentUserId}`);

    // Handle new messages
    const handleNewMessage = (message: MessageWithSender) => {
      setMessages((prev) => [...prev, message]);
    };

    // Handle typing events
    const handleTypingEvent = ({ userId, isTyping }: TypingEvent) => {
      setTypingUsers((prev) =>
        isTyping
          ? [...prev.filter((id) => id !== userId), userId]
          : prev.filter((id) => id !== userId)
      );
    };

    // Handle conversation updates
    const handleConversationUpdate = () => {
      // You might want to refetch conversations here
      console.log("Conversation updated, refetch if needed");
    };

    channel.bind("new-message", handleNewMessage);
    channel.bind("user-typing", handleTypingEvent);
    conversationChannel.bind("update-conversations", handleConversationUpdate);

    return () => {
      channel.unbind("new-message", handleNewMessage);
      channel.unbind("user-typing", handleTypingEvent);
      conversationChannel.unbind(
        "update-conversations",
        handleConversationUpdate
      );
      pusherClient.unsubscribe(`chat-${currentUserId}`);
      pusherClient.unsubscribe(`user-${currentUserId}`);
    };
  }, [currentUserId, session?.user?.id]);

  return { messages, typingUsers, setMessages };
};
