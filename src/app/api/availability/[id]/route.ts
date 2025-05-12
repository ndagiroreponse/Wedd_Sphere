import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";
import { availabilitySchema } from "../../../../../validations/availability.schema";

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
    const body = await req.json();
    const id = (await params).id;

    const validatedData = availabilitySchema.parse(body);

    const availability = await prisma.availability.findUnique({
      where: { id: id },
    });

    if (!availability) {
      return NextResponse.json(
        { success: false, message: "Availability not found" },
        { status: 404 }
      );
    }

    // Check if vendor owns this availability
    const vendor = await prisma.user.findUnique({
      where: { id: token.id, role: "VENDOR" },
    });

    if (!vendor || availability.vendorId !== vendor.id) {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    // Check if availability is booked
    if (availability.isBooked) {
      return NextResponse.json(
        { success: false, message: "Cannot modify booked availability" },
        { status: 400 }
      );
    }

    // Check for overlapping availability
    const overlapping = await prisma.availability.findFirst({
      where: {
        vendorId: vendor.id,
        date: validatedData.date,
        NOT: { id: id },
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

    const updatedAvailability = await prisma.availability.update({
      where: { id: id },
      data: {
        date: validatedData.date,
        startTime: validatedData.startTime,
        endTime: validatedData.endTime,
      },
    });

    return NextResponse.json({ success: true, data: updatedAvailability });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function DELETE(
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

    const availability = await prisma.availability.findUnique({
      where: { id: id },
    });

    if (!availability) {
      return NextResponse.json(
        { success: false, message: "Availability not found" },
        { status: 404 }
      );
    }

    // Check if vendor owns this availability
    const vendor = await prisma.user.findUnique({
      where: { id: token.id },
    });

    if (!vendor || availability.vendorId !== vendor.id) {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    // Check if availability is booked
    if (availability.isBooked) {
      return NextResponse.json(
        { success: false, message: "Cannot delete booked availability" },
        { status: 400 }
      );
    }

    await prisma.availability.delete({
      where: { id: id },
    });

    return NextResponse.json(
      { success: true, message: "Availability deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
