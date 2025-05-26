import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../../../../prisma/client";
import { getToken } from "next-auth/jwt";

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
    const limit = parseInt(searchParams.get("limit") || "6");

    // Initial query for featured vendors
    const featuredVendors = await prisma.user.findMany({
      where: {
        role: "VENDOR",
        isActive: true,
        rating: { gte: 4.0 },
        services: {
          some: {
            isPopular: true,
          },
        },
      },
      take: limit,
      orderBy: [{ rating: "desc" }, { reviewCount: "desc" }],
    });

    // If we don't have enough featured vendors, supplement with highest rated vendors
    let vendors = [...featuredVendors];
    if (vendors.length < limit) {
      const additionalCount = limit - vendors.length;
      const existingIds = vendors.map((v) => v.id);

      const additionalVendors = await prisma.user.findMany({
        where: {
          role: "VENDOR",
          isActive: true,
          id: { notIn: existingIds },
        },
        take: additionalCount,
        orderBy: [{ rating: "desc" }, { reviewCount: "desc" }],
      });

      vendors = [...vendors, ...additionalVendors];
    }

    // Get reviews for all vendors with proper relation fields
    const vendorIds = vendors.map((v) => v.id);
    const reviews = await prisma.review.findMany({
      where: {
        vendorId: { in: vendorIds },
      },
      orderBy: { createdAt: "desc" },
    });

    // Calculate actual ratings from reviews
    const vendorRatings = new Map();

    // Initialize rating data for each vendor
    vendorIds.forEach((id) => {
      vendorRatings.set(id, { totalRating: 0, count: 0 });
    });

    // Calculate ratings from actual reviews
    reviews.forEach((review) => {
      const data = vendorRatings.get(review.vendorId);
      if (data) {
        data.totalRating += review.rating;
        data.count += 1;
        vendorRatings.set(review.vendorId, data);
      }
    });

    // Enhance vendor data with reviews and calculated ratings
    const enhancedVendors = await Promise.all(
      vendors.map(async (vendor) => {
        const vendorReviews = reviews
          .filter((review) => review.vendorId === vendor.id)
          .slice(0, 3);

        // Calculate and update rating info
        const ratingData = vendorRatings.get(vendor.id) || {
          totalRating: 0,
          count: 0,
        };
        const calculatedRating =
          ratingData.count > 0
            ? parseFloat((ratingData.totalRating / ratingData.count).toFixed(1))
            : 0;

        // Check if vendor has is favorited by the customer
        const isFavorited = await prisma.favorite.findMany({
          where: {
            customerId: token.id,
            vendorId: vendor.id,
          },
        });

        // Check if vendor is favorited by the customer
        if (!isFavorited || isFavorited.length === 0) {
          vendor.isSubscribed = false; // Default to false if no favorite found
        } else {
          // Add favorite status to vendor data
          vendor.isSubscribed = true;
        }

        return {
          ...vendor,
          rating: calculatedRating, // Use calculated rating instead of stored value
          reviewCount: ratingData.count, // Use actual count of reviews
          reviews: vendorReviews,
        };
      })
    );

    return NextResponse.json({
      success: true,
      data: enhancedVendors,
    });
  } catch (error) {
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
