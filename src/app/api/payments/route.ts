import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../prisma/client";

export async function POST(request: NextRequest) {
  const token = await getToken({ req: request });

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { bookingId, amount, paymentMethod, phoneNumber } =
      await request.json();

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    //TODO: I would integrate with the actual MoMo/Airtel APIs here
    // This is a mock implementation
    const paymentReference = `PAY-${Date.now()}`;

    const payment = await prisma.payment.create({
      data: {
        vendorId: booking.vendorId,
        customerId: token.id,
        amount,
        status: "COMPLETED",
        method: paymentMethod,
        reference: paymentReference,
        phoneNumber: phoneNumber,
      },
    });

    // Update booking status
    await prisma.booking.update({
      where: { id: bookingId },
      data: { isPaid: true, status: "CONFIRMED" },
    });

    return NextResponse.json({
      success: true,
      paymentId: payment.id,
      reference: payment.reference,
    });
  } catch (error) {
    console.error("Payment processing failed:", error);
    return NextResponse.json(
      { error: "Payment processing failed" },
      { status: 500 }
    );
  }
}
