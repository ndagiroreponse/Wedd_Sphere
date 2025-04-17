"use client";

import { MessageBubble } from "@/components/messaging/message-bubble";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Paperclip, Send } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function ConversationView() {
  // Mock data - replace with real data fetching
  const messages = [
    {
      id: "1",
      content:
        "Hi there! I'm interested in booking your photography services for my wedding.",
      isCurrentUser: false,
      timestamp: new Date(Date.now() - 3600000),
      user: {
        name: "Photographer",
        avatar: "/placeholder-avatar.jpg",
      },
      isRead: true,
    },
    {
      id: "2",
      content: "That's great! What date were you thinking?",
      isCurrentUser: true,
      timestamp: new Date(Date.now() - 1800000),
      user: {
        name: "You",
        avatar: "/placeholder-avatar.jpg",
      },
      isRead: true,
    },
    {
      id: "3",
      content: "June 15th, 2024. Do you have availability?",
      isCurrentUser: false,
      timestamp: new Date(Date.now() - 900000),
      user: {
        name: "Photographer",
        avatar: "/placeholder-avatar.jpg",
      },
      isRead: true,
    },
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b flex items-center space-x-3">
        <Avatar>
          <AvatarImage src="/placeholder-avatar.jpg" />
          <AvatarFallback>P</AvatarFallback>
        </Avatar>
        <div>
          <h3 className="font-medium">Photographer Name</h3>
          <p className="text-sm text-gray-500">Online</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <MessageBubble key={message.id} {...message} />
        ))}
      </div>

      <div className="p-4 border-t">
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="icon">
            <Paperclip className="h-5 w-5" />
          </Button>
          <Input placeholder="Type your message..." className="flex-1" />
          <Button size="icon">
            <Send className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
