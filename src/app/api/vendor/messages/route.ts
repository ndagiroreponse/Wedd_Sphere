import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";

export async function GET(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "VENDOR") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    // Get conversations where vendor is either sender or receiver
    const conversations = await prisma.message.findMany({
      where: {
        OR: [{ senderId: token.id }, { receiverId: token.id }],
      },
      distinct: ["bookingId"],
      include: {
        sender: true,
        receiver: true,
        booking: {
          include: {
            service: true,
            user: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: conversations });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function POST(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "VENDOR") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { receiverId, bookingId, content } = await req.json();

    const message = await prisma.message.create({
      data: {
        senderId: token.id,
        receiverId,
        bookingId,
        content,
      },
      include: {
        sender: true,
        receiver: true,
      },
    });

    // TODO: Send real-time notification to receiver

    return NextResponse.json({ success: true, data: message }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
