import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../../prisma/client";
import { createNotification } from "@/actions/notifications";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const id = (await params).id;

    const booking = await prisma.booking.findUnique({
      where: { id: id, customerId: token.id },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, message: "Booking not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: booking });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const id = (await params).id;

    const body = await req.json();

    const booking = await prisma.booking.update({
      where: { id: id, customerId: token.id },
      data: {
        status: body.status,
      },
      select: {
        customer: true,
      },
    });

    await createNotification(
      token.id,
      "BOOKING_UPDATE",
      "Booking Status Updated",
      `Your booking with ${booking.customer.name} has been ${body.status}.`,
      id
    );

    return NextResponse.json({ success: true, data: booking });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
