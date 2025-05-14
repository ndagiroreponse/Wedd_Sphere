"use client";

import { DahboardMessageBubble } from "@/components/messaging/DahboardMessageBubble";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Paperclip, Send } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";
import { useParams } from "next/navigation";
import { User } from "@/types/user";

interface Message {
  id: string;
  content: string;
  isCurrentUser: boolean;
  timestamp: Date;
  user: User;
  sender: User;
  receiver: User;
  isRead: boolean;
  createdAt: Date;
}

export function ConversationView() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const params = useParams();
  const bookingId = params?.id;

  useEffect(() => {
    if (!bookingId) return;

    const fetchMessages = async () => {
      try {
        const response = await fetch(
          `/api/vendor/messages?bookingId=${bookingId}`
        );
        if (!response.ok) throw new Error("Failed to fetch messages");
        const { data } = await response.json();
        setMessages(data);
      } catch (error) {
        toast({
          message:
            error instanceof Error ? error.message : "Failed to load messages",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [bookingId, toast]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !bookingId) return;

    try {
      const response = await fetch("/api/vendor/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookingId,
          content: newMessage,
        }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const { data } = await response.json();
      setMessages((prev) => [...prev, data]);
      setNewMessage("");
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to send message",
        type: "error",
      });
    }
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col">
        <div className="p-4 border-b flex items-center space-x-3">
          <div className="h-10 w-10 rounded-full bg-gray-200 animate-pulse"></div>
          <div className="space-y-2">
            <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-3 w-24 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {[1, 2, 3].map((id) => (
            <div
              key={id}
              className="h-16 w-full bg-gray-100 rounded-lg animate-pulse"
            ></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b flex items-center space-x-3">
        <Avatar>
          <AvatarImage src={messages[0]?.receiver?.image || undefined} />
          <AvatarFallback>
            {messages[0]?.receiver?.name?.[0]?.toUpperCase() || "U"}
          </AvatarFallback>
        </Avatar>
        <div>
          <h3 className="font-medium">
            {messages[0]?.receiver?.name || "User"}
          </h3>
          <p className="text-sm text-gray-500">Online</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {!loading && messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500">No messages yet</p>
          </div>
        )}
        {messages.map((message) => (
          <DahboardMessageBubble
            key={message.id}
            content={message.content}
            isCurrentUser={message.sender.id === "current-user-id"} // You'll need to set this properly
            timestamp={message.createdAt}
            user={{
              name: message.sender?.name || "User",
              avatar: message.sender?.image || undefined,
            }}
            isRead={message.isRead}
          />
        ))}
        {messages.length === 0 && (
          <p className="text-center text-gray-500 py-8">No messages yet</p>
        )}
      </div>

      <div className="p-4 border-t">
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="icon">
            <Paperclip className="h-5 w-5" />
          </Button>
          <Input
            placeholder="Type your message..."
            className="flex-1"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
          />
          <Button size="icon" onClick={handleSendMessage}>
            <Send className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
