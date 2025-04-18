import { NextResponse } from "next/server";
import prisma from "../../../../../prisma/client";

export async function GET() {
  try {
    // Get all featured vendors only
    const vendors = await prisma.vendor.findMany({
      where: {
        isFeatured: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: vendors,
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
