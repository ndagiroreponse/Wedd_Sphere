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
    const bookings = await prisma.booking.findMany({
      where: { vendorId: token.id },
      select: {
        date: true,
        amount: true,
      },
    });

    const grouped = bookings.reduce((acc, booking) => {
      const month = new Date(booking.date).toLocaleString("default", {
        month: "short",
      });

      if (!acc[month]) {
        acc[month] = { month, views: 0, bookings: 0, revenue: 0 };
      }

      acc[month].views += 50; // Simulated views count
      acc[month].bookings += 1;
      acc[month].revenue += booking.amount;

      return acc;
    }, {} as Record<string, { month: string; views: number; bookings: number; revenue: number }>);

    const data = Object.values(grouped).sort(
      (a, b) =>
        new Date(`2024-${a.month}-01`).getMonth() -
        new Date(`2024-${b.month}-01`).getMonth()
    );

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: (error as Error).message },
      { status: 500 }
    );
  }
}
