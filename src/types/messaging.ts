import { User } from "@prisma/client";

export interface MessageWithSender {
  id: string;
  content: string;
  senderId: string;
  receiverId: string;
  bookingId?: string | null;
  attachments: string[];
  emoji?: string | null;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
  sender: {
    id: string;
    name: string | null;
    image: string | null;
    role: string;
  };
}

export interface ConversationWithUsers {
  id: string;
  user1Id: string;
  user2Id: string;
  lastMessageId: string | null;
  unreadCount: number;
  createdAt: Date;
  updatedAt: Date;
  user1: User;
  user2: User;
  lastMessage: MessageWithSender | null;
}

export interface TypingEvent {
  userId: string;
  isTyping: boolean;
}

export interface Message {
  id: string;
  content: string;
  senderId: string;
  receiverId: string;
  bookingId?: string | null;
  attachments: string[];
  emoji?: string | null;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Conversation {
  id: string;
  user: User;
  lastMessage: string;
  unread: number;
  timestamp: Date;
}
