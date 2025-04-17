import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../prisma/client";
import { Prisma } from "@prisma/client";
import { messageSchema } from "../../../../validations/message.schema";

export async function GET(req: NextRequest) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const bookingId = searchParams.get("bookingId");

    if (!userId && !bookingId) {
      return NextResponse.json(
        { success: false, message: "Either userId or bookingId is required" },
        { status: 400 }
      );
    }

    const where: Prisma.MessageWhereInput = {
      OR: [{ senderId: token.id }, { receiverId: token.id }],
    };

    if (userId) {
      where.AND = [
        {
          OR: [
            { senderId: userId, receiverId: token.id },
            { senderId: token.id, receiverId: userId },
          ],
        },
      ];
    }

    if (bookingId) {
      where.bookingId = bookingId;
    }

    const messages = await prisma.message.findMany({
      where,
      orderBy: {
        createdAt: "asc",
      },
      include: {
        sender: true,
        receiver: true,
      },
    });

    // Mark messages as read
    await prisma.message.updateMany({
      where: {
        ...where,
        receiverId: token.id,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    return NextResponse.json({ success: true, data: messages });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const validatedData = messageSchema.parse(body);

    const message = await prisma.message.create({
      data: {
        senderId: token.id,
        receiverId: validatedData.receiverId,
        bookingId: validatedData.bookingId,
        content: validatedData.content,
      },
      include: {
        sender: true,
        receiver: true,
      },
    });

    // Create notification for receiver
    await prisma.notification.create({
      data: {
        userId: validatedData.receiverId,
        type: "NEW_MESSAGE",
        title: "New Message",
        message: `You have a new message from ${message.sender.name}`,
        referenceId: message.id,
      },
    });

    return NextResponse.json({ success: true, data: message }, { status: 201 });
  } catch (error) {
    console.error("Error sending message:", error);
    return NextResponse.json(
      { success: false, message: "Failed to send message" },
      { status: 500 }
    );
  }
}
