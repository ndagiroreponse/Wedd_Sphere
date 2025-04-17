import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../prisma/client";
import { availabilitySchema } from "../../../../validations/availability.schema";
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
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const where: Prisma.AvailabilityWhereInput = { vendorId: token.id };

    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const availability = await prisma.availability.findMany({
      where,
      orderBy: {
        date: "asc",
      },
    });

    return NextResponse.json({ success: true, data: availability });
  } catch (error) {
    console.error("Error fetching availability:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch availability" },
      { status: 500 }
    );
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
    const body = await req.json();
    const validatedData = availabilitySchema.parse(body);

    // Check if vendor exists
    const vendor = await prisma.vendor.findUnique({
      where: { userId: token.id },
    });

    if (!vendor) {
      return NextResponse.json(
        { success: false, message: "Vendor profile not found" },
        { status: 404 }
      );
    }

    // Check for overlapping availability
    const overlapping = await prisma.availability.findFirst({
      where: {
        vendorId: vendor.id,
        date: validatedData.date,
        OR: [
          {
            startTime: { lt: validatedData.endTime },
            endTime: { gt: validatedData.startTime },
          },
        ],
      },
    });

    if (overlapping) {
      return NextResponse.json(
        { success: false, message: "Overlapping availability exists" },
        { status: 400 }
      );
    }

    const availability = await prisma.availability.create({
      data: {
        vendorId: vendor.id,
        date: validatedData.date,
        startTime: validatedData.startTime,
        endTime: validatedData.endTime,
      },
    });

    return NextResponse.json(
      { success: true, data: availability },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating availability:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create availability" },
      { status: 500 }
    );
  }
}
