import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../prisma/client";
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
    const bookingId = searchParams.get("bookingId");

    const messages = await prisma.message.findMany({
      where: {
        OR: [{ senderId: token.id }, { receiverId: token.id }],
        bookingId: bookingId || undefined,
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
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ data: messages });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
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
    });

    // Create notification for receiver
    await prisma.notification.create({
      data: {
        userId: validatedData.receiverId,
        type: "NEW_MESSAGE",
        title: "New Message",
        message: `You have a new message from ${token.name}`,
        referenceId: message.id,
      },
    });

    return NextResponse.json({ success: true, data: message }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
