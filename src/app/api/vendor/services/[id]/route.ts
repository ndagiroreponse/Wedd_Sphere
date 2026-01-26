import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../../prisma/client";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const token = await getToken({ req });

  if (!token || token.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  const vendorId = (await params).id;

  try {
    const body = await req.json();

    const service = await prisma.service.create({
      data: {
        vendorId: vendorId,
        name: body.name,
        description: body.description,
        minPrice: body.minPrice,
        maxPrice: body.maxPrice,
        duration: body.duration,
        minGuests: body.minGuests,
        maxGuests: body.maxGuests,
        isPopular: body.isPopular || false,
        images: body.images || [],
        category: "OTHER",
      },
    });

    return NextResponse.json({ success: true, data: service }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const token = await getToken({ req });

  if (!token || token.role !== "VENDOR") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const id = (await params).id;

    const service = await prisma.service.findUnique({
      where: { id: id, vendorId: token.id },
    });

    if (!service) {
      return NextResponse.json(
        { success: false, message: "Service not found" },
        { status: 404 },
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
  { params }: { params: Promise<{ id: string }> },
) {
  const token = await getToken({ req });

  if (!token || token.role !== "VENDOR") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const id = (await params).id;

    const body = await req.json();

    const service = await prisma.service.update({
      where: { id: id, vendorId: token.id },
      data: {
        name: body.name,
        description: body.description,
        minPrice: body.minPrice,
        maxPrice: body.maxPrice,
        duration: body.duration,
        minGuests: body.minGuests,
        maxGuests: body.maxGuests,
        isPopular: body.isPopular,
      },
    });

    return NextResponse.json({ success: true, data: service });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const token = await getToken({ req });

  if (!token || token.role !== "VENDOR") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 },
    );
  }

  try {
    const id = (await params).id;

    await prisma.service.delete({
      where: { id: id, vendorId: token.id },
    });

    return NextResponse.json(
      { success: true, message: "Service deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
