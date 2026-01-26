import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";
import { serviceSchema } from "../../../../../validations/service.schema";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = (await params).id;

    const service = await prisma.service.findUnique({
      where: { id: id },
    });

    if (!service) {
      return NextResponse.json(
        { success: false, message: "Service not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: service });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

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
    const id = (await params).id;

    const body = await req.json();
    const validatedData = serviceSchema.parse(body);

    const service = await prisma.service.findUnique({
      where: { id: id },
    });

    if (!service) {
      return NextResponse.json(
        { success: false, message: "Service not found" },
        { status: 404 }
      );
    }

    // Check if vendor owns this service
    const vendor = await prisma.user.findUnique({
      where: { id: token.id },
    });

    if (!vendor || service.vendorId !== vendor.id) {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    const updatedService = await prisma.service.update({
      where: { id: id },
      data: {
        name: validatedData.name,
        description: validatedData.description,
        minPrice: validatedData.minPrice,
        maxPrice: validatedData.maxPrice,
        duration: validatedData.duration,
        minGuests: validatedData.minGuests,
        maxGuests: validatedData.maxGuests,
        isPopular: validatedData.isPopular,
      },
    });

    return NextResponse.json({ success: true, data: updatedService });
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

    const service = await prisma.service.findUnique({
      where: { id: id },
    });

    if (!service) {
      return NextResponse.json(
        { success: false, message: "Service not found" },
        { status: 404 }
      );
    }

    // Check if vendor owns this service
    const vendor = await prisma.user.findUnique({
      where: { id: token.id },
    });

    if (!vendor || service.vendorId !== vendor.id) {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    // Check if service has bookings
    const hasBookings = await prisma.booking.findFirst({
      where: {
        services: {
          some: {
            id: id,
          },
        },
      },
    });

    if (hasBookings) {
      return NextResponse.json(
        {
          success: false,
          message: "Cannot delete service with existing bookings",
        },
        { status: 400 }
      );
    }

    await prisma.service.delete({
      where: { id: id },
    });

    return NextResponse.json(
      { success: true, message: "Service deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
