import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../prisma/client";

export async function GET(req: NextRequest) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const favorites = await prisma.favorite.findMany({
      where: { customerId: token.id },
      include: {
        vendor: {
          include: {
            services: true,
            location: true,
            reviews: {
              select: {
                rating: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ success: true, data: favorites });
  } catch (error) {
    console.error("Error fetching favorites:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch favorites" },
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
    const { vendorId } = await req.json();

    // Check if vendor exists
    const vendor = await prisma.vendor.findUnique({
      where: { id: vendorId },
    });

    if (!vendor) {
      return NextResponse.json(
        { success: false, message: "Vendor not found" },
        { status: 404 }
      );
    }

    // Check if already favorited
    const existingFavorite = await prisma.favorite.findFirst({
      where: {
        customerId: token.id,
        vendorId,
      },
    });

    if (existingFavorite) {
      return NextResponse.json(
        { success: false, message: "Vendor already in favorites" },
        { status: 400 }
      );
    }

    const favorite = await prisma.favorite.create({
      data: {
        customerId: token.id,
        vendorId,
      },
      include: {
        vendor: true,
      },
    });

    return NextResponse.json(
      { success: true, data: favorite },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error adding to favorites:", error);
    return NextResponse.json(
      { success: false, message: "Failed to add to favorites" },
      { status: 500 }
    );
  }
}
