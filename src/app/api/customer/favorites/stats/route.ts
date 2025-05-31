import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../../prisma/client";

export async function GET(req: NextRequest) {
  const token = await getToken({ req });
  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    // Get counts for each favorite type
    const [vendorsCount, servicesCount, inspirationCount] = await Promise.all([
      // Vendors count - direct favorites where vendorId exists
      prisma.favorite.count({
        where: {
          customerId: token.id as string,
        },
      }),

      // Services count - count services from vendors that are favorited
      prisma.service.count({
        where: {
          vendor: {
            favorites: {
              some: {
                customerId: token.id as string,
              },
            },
          },
        },
      }),

      // Inspiration count - count favorited inspirations
      prisma.inspirationFavorite.count({
        where: {
          customerId: token.id as string,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        vendors: vendorsCount,
        services: servicesCount,
        inspiration: inspirationCount,
      },
    });
  } catch (error) {
    console.error("Error fetching favorites stats:", error);
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "An unknown error occurred",
      },
      { status: 500 }
    );
  }
}
