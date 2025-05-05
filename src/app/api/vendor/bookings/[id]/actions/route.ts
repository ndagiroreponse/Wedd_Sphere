import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { BookingStatus } from "@prisma/client";
import prisma from "../../../../../../../prisma/client";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const token = await getToken({ req });

  if (!token || token.role !== "VENDOR") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { action } = await req.json();

    if (!["confirm", "complete", "cancel"].includes(action)) {
      return NextResponse.json(
        { success: false, message: "Invalid action" },
        { status: 400 }
      );
    }

    let status: BookingStatus;
    switch (action) {
      case "confirm":
        status = "CONFIRMED";
        break;
      case "complete":
        status = "COMPLETED";
        break;
      case "cancel":
        status = "CANCELLED";
        break;
      default:
        status = "PENDING";
    }

    const { id } = await params;

    const booking = await prisma.booking.update({
      where: { id: id, vendorId: token.id },
      data: { status },
      include: { user: true, service: true },
    });

    // TODO: Send notification to customer

    return NextResponse.json({ success: true, data: booking });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
