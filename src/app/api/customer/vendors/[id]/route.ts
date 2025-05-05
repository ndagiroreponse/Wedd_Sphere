import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../../prisma/client";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;

    const vendor = await prisma.user.findUnique({
      where: { id: id, role: "VENDOR" },
      include: {
        services: true,
        reviews: {
          include: { vendor: true },
          orderBy: { createdAt: "desc" },
        },
        location: true,
        socialLinks: true,
      },
    });

    if (!vendor) {
      return NextResponse.json(
        { success: false, message: "Vendor not found" },
        { status: 404 }
      );
    }

    // Check if vendor is favorited by current user
    const isFavorite = await prisma.favorite.findFirst({
      where: {
        customerId: token.id,
        vendorId: id,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...vendor,
        isFavorite: !!isFavorite,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
