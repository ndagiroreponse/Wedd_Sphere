import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";
import { Prisma } from "@prisma/client";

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
    const vendorId = searchParams.get("vendorId");
    const bookingId = searchParams.get("bookingId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const where: Prisma.MessageWhereInput = {
      OR: [{ senderId: token.id }, { receiverId: token.id }],
    };

    if (vendorId) {
      where.OR = [
        { senderId: token.id, receiverId: vendorId },
        { senderId: vendorId, receiverId: token.id },
      ];
    }
    if (bookingId) where.bookingId = bookingId;

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where,
        skip,
        take: limit,
        include: {
          sender: true,
          receiver: true,
          booking: {
            include: {
              service: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.message.count({ where }),
    ]);

    // Mark messages as read
    await prisma.message.updateMany({
      where: {
        receiverId: token.id,
        isRead: false,
      },
      data: { isRead: true },
    });

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      data: messages,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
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
