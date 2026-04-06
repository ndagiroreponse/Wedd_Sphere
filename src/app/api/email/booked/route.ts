import { NextRequest, NextResponse } from "next/server";
import { sendBookedEmail } from "@/lib/bookedEmail";

interface BookedEmailRequest {
  bookingId?: string;
  vendorName?: string;
  serviceName?: string;
  customerName?: string;
  date: string;
  startTime: string;
  endTime: string;
  amount: number;
  notes?: string;
}

export async function POST(req: NextRequest) {
  try {
    const payload = (await req.json()) as BookedEmailRequest;

    if (!payload.date || !payload.startTime || !payload.endTime) {
      return NextResponse.json(
        { error: "Booking date and time are required" },
        { status: 400 },
      );
    }

    if (payload.amount === undefined || payload.amount === null) {
      return NextResponse.json(
        { error: "Booking amount is required" },
        { status: 400 },
      );
    }

    await sendBookedEmail(payload);

    return NextResponse.json(
      { message: "Booking notification email sent" },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    return NextResponse.json(
      { message: "Unknown error sending booking notification" },
      { status: 500 },
    );
  }
}
