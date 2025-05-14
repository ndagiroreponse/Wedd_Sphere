"use server";

import { pusherServer } from "@/lib/pusher";
import { revalidatePath } from "next/cache";
import prisma from "../../prisma/client";
import { MessageWithSender } from "@/types/messaging";

export const sendMessage = async (
  senderId: string,
  receiverId: string,
  content: string,
  bookingId?: string,
  attachments: string[] = [],
  emoji?: string
): Promise<{
  success: boolean;
  message?: MessageWithSender;
  error?: string;
}> => {
  try {
    // Start a transaction to ensure data consistency
    const result = await prisma.$transaction(async (tx) => {
      // Create the message
      const message = await tx.message.create({
        data: {
          senderId,
          receiverId,
          content,
          bookingId,
          attachments,
          emoji,
        },
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              image: true,
              role: true,
            },
          },
        },
      });

      // Update or create conversation
      await tx.conversation.upsert({
        where: {
          user1Id_user2Id: {
            user1Id: senderId < receiverId ? senderId : receiverId,
            user2Id: senderId < receiverId ? receiverId : senderId,
          },
        },
        create: {
          user1Id: senderId < receiverId ? senderId : receiverId,
          user2Id: senderId < receiverId ? receiverId : senderId,
          lastMessageId: message.id,
          unreadCount: senderId < receiverId ? 0 : 1,
        },
        update: {
          lastMessageId: message.id,
          unreadCount: {
            increment: senderId === message.senderId ? 0 : 1,
          },
        },
      });

      return message;
    });

    // Trigger Pusher events
    await Promise.all([
      pusherServer.trigger(`chat-${receiverId}`, "new-message", result),
      pusherServer.trigger(`user-${senderId}`, "update-conversations", {
        userId: receiverId,
      }),
      pusherServer.trigger(`user-${receiverId}`, "update-conversations", {
        userId: senderId,
      }),
    ]);

    revalidatePath("/dashboard/messages");

    return { success: true, message: result };
  } catch (error) {
    console.error("Error sending message:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to send message",
    };
  }
};

export const sendTypingEvent = async (
  senderId: string,
  receiverId: string,
  isTyping: boolean
) => {
  try {
    await pusherServer.trigger(`chat-${receiverId}`, "user-typing", {
      userId: senderId,
      isTyping,
    });
    return { success: true };
  } catch (error) {
    console.error("Error sending typing event:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to send typing event",
    };
  }
};
