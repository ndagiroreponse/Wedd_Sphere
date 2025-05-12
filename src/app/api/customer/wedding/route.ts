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
    });

    if (!wedding) {
      return NextResponse.json(
        { success: false, message: "Wedding details not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: wedding,
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
