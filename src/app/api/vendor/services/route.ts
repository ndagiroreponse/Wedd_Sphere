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
    const services = await prisma.service.findMany({
      where: { vendorId: token.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: services });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function POST(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "VENDOR") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();

    const service = await prisma.service.create({
      data: {
        vendorId: token.id,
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
