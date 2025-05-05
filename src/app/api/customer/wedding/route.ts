import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";

export async function GET(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "CUSTOMER") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    // Get the customer's wedding details
    const wedding = await prisma.wedding.findUnique({
      where: { customerId: token.id },
      include: {
        bookings: {
          where: {
            status: { in: ["PENDING", "CONFIRMED"] },
          },
          include: {
            service: true,
          },
        },
      },
    });

    if (!wedding) {
      return NextResponse.json(
        { success: false, message: "Wedding details not found" },
        { status: 404 }
      );
    }

    // Calculate vendor completion status
    const vendorStatus = {
      venue: wedding.bookings.some((b) => b.service.category === "VENUE"),
      catering: wedding.bookings.some((b) => b.service.category === "CATERER"),
      photographer: wedding.bookings.some(
        (b) => b.service.category === "PHOTOGRAPHER"
      ),
      attire: wedding.bookings.some((b) => b.service.category === "ATTIRE"),
    };

    return NextResponse.json({
      success: true,
      data: {
        weddingDate: wedding.date,
        vendorStatus,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
