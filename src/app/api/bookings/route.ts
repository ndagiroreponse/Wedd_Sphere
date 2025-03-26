import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const bookings = await prisma.booking.findMany({
      where: {
        OR: [
          { userId: session.user.id },
          { vendor: { userId: session.user.id } },
        ],
      },
      include: {
        vendor: true,
        service: true,
        user: true,
      },
    });

    return NextResponse.json(bookings);
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { vendorId, serviceId, date } = await request.json();

    const booking = await prisma.booking.create({
      data: {
        vendorId,
        serviceId,
        userId: session.user.id,
        date: new Date(date),
      },
    });

    return NextResponse.json(booking);
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
