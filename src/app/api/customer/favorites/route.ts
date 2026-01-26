import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { Category, Prisma } from "@prisma/client";
import prisma from "../../../../../prisma/client";

// Enhanced interface for better type safety
interface FavoriteQueryParams {
  limit?: number;
  offset?: number;
  category?: string;
  sortBy?: "recent" | "name" | "rating" | "price" | "popularity";
  sortOrder?: "asc" | "desc";
  search?: string;
  minRating?: number;
  maxPrice?: number;
  location?: string;
  verified?: boolean;
  premium?: boolean;
  featured?: boolean;
}

interface EnhancedVendor {
  id: string;
  name: string;
  businessName?: string | null | undefined;
  email: string | null;
  image?: string | null;
  logo?: string | null;
  coverImage?: string | null;
  description?: string | null;
  categories: string[] | null;
  rating: number | null;
  reviewCount: number | null;
  isVerified: boolean | null;
  isPremium: boolean | null;
  isFeatured: boolean | null;
  isSubscribed: boolean | null;
  location?: {
    address: string | null;
    city: string | null;
    state: string | null;
    zipCode: string | null;
    country: string | null;
    latitude?: number | null;
    longitude?: number | null;
  } | null;
  socialLinks?: Array<{
    platform: string | null;
    url: string | null;
  }> | null;
  reviews?: Array<{
    id: string | null;
    rating: number | null;
    comment: string | null;
    createdAt: string | null;
    customerId: string | null;
  }> | null;
  services?: Array<{
    id: string | null;
    name: string | null;
    price: number | null;
    category: string | null;
    description: string | null;
    duration: number | null;
    isPopular: boolean | null;
  }> | null;
  pricing?: Array<{
    id: string | null;
    name: string | null;
    price: number | null;
    features: string[] | null;
    description: string | null;
  }> | null;
  availability?: Array<{
    date: string | null;
    startTime: string | null;
    endTime: string | null;
    isBooked: boolean | null;
  }> | null;
  stats?: {
    totalBookings: number | null;
    completedBookings: number | null;
    responseTime: number | null;
    averagePrice: number | null;
  } | null;
}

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

    function getSortBy(
      value: string | null
    ): "recent" | "name" | "rating" | "price" | "popularity" | undefined {
      switch (value) {
        case "recent":
        case "name":
        case "rating":
        case "price":
        case "popularity":
          return value;
        default:
          return undefined;
      }
    }

    function getSortOrder(value: string | null): "asc" | "desc" | undefined {
      switch (value) {
        case "asc":
        case "desc":
          return value;
        default:
          return undefined;
      }
    }

    // Parse query parameters with enhanced validation
    const params: FavoriteQueryParams = {
      limit: Math.min(parseInt(searchParams.get("limit") || "12"), 50),
      offset: Math.max(parseInt(searchParams.get("offset") || "0"), 0),
      category: searchParams.get("category") || undefined,
      sortBy: getSortBy(searchParams.get("sortBy")) || "recent",
      sortOrder: getSortOrder(searchParams.get("sortOrder")) || "desc",
      search: searchParams.get("search") || undefined,
      minRating: searchParams.get("minRating")
        ? parseFloat(searchParams.get("minRating")!)
        : undefined,
      maxPrice: searchParams.get("maxPrice")
        ? parseFloat(searchParams.get("maxPrice")!)
        : undefined,
      location: searchParams.get("location") || undefined,
      verified: searchParams.get("verified") === "true",
      premium: searchParams.get("premium") === "true",
      featured: searchParams.get("featured") === "true",
    };

    // Build dynamic where clause
    const whereClause: Prisma.UserWhereInput = {
      role: "VENDOR",
      isActive: true,
    };

    // Apply filters
    if (params.category) {
      whereClause.categories = {
        has: params.category.toUpperCase() as Category,
      };
    }

    if (params.minRating) {
      whereClause.rating = {
        gte: params.minRating,
      };
    }

    if (params.verified) {
      whereClause.isVerified = true;
    }

    if (params.premium) {
      whereClause.isPremium = true;
    }

    if (params.featured) {
      whereClause.isFeatured = true;
    }

    if (params.search) {
      whereClause.OR = [
        { name: { contains: params.search, mode: "insensitive" } },
        { businessName: { contains: params.search, mode: "insensitive" } },
        { description: { contains: params.search, mode: "insensitive" } },
      ];
    }

    if (params.location) {
      whereClause.location = {
        OR: [
          { city: { contains: params.location, mode: "insensitive" } },
          { state: { contains: params.location, mode: "insensitive" } },
          { address: { contains: params.location, mode: "insensitive" } },
        ],
      };
    }

    // Build order by clause
    const orderBy: Prisma.UserOrderByWithRelationInput[] = [];

    switch (params.sortBy) {
      case "name":
        orderBy.push({ name: params.sortOrder });
        break;
      case "rating":
        orderBy.push({ rating: params.sortOrder });
        break;
      case "popularity":
        orderBy.push({ reviewCount: params.sortOrder });
        break;
      case "recent":
      default:
        orderBy.push({ createdAt: params.sortOrder });
    }

    // Add secondary sort for consistency
    orderBy.push({ id: "asc" });

    // Get total count for pagination
    const totalCount = await prisma.user.count({ where: whereClause });

    // Fetch vendors with all relations
    const vendors = await prisma.user.findMany({
      where: whereClause,
      take: params.limit,
      skip: params.offset,
      orderBy,
      include: {
        location: true,
        socialLinks: true,
        services: {
          where: { isPopular: true },
          take: 3,
          orderBy: { createdAt: "desc" },
        },
        pricing: {
          take: 3,
          orderBy: { price: "asc" },
        },
        availability: {
          where: {
            date: { gte: new Date() },
            isBooked: false,
          },
          take: 5,
          orderBy: { date: "asc" },
        },
      },
    });

    // Get vendor IDs for batch operations
    const vendorIds = vendors.map((v) => v.id);

    // Fetch reviews with customer info
    const reviews = await prisma.review.findMany({
      where: {
        vendorId: { in: vendorIds },
      },
      orderBy: { createdAt: "desc" },
      take: 300, // Limit to prevent excessive data
    });

    // Fetch favorites for current user
    const favorites = await prisma.favorite.findMany({
      where: {
        customerId: token.id as string,
        vendorId: { in: vendorIds },
      },
    });

    // Fetch booking statistics
    const bookingStats = await prisma.booking.groupBy({
      by: ["vendorId"],
      where: {
        vendorId: { in: vendorIds },
      },
      _count: {
        id: true,
      },
      _avg: {
        amount: true,
      },
    });

    // Create lookup maps for performance
    const favoritesMap = new Map(favorites.map((f) => [f.vendorId, true]));
    const reviewsMap = new Map<string, typeof reviews>([]);
    const statsMap = new Map<string, { count: number; avgAmount: number }>();

    // Group reviews by vendor
    vendorIds.forEach((id) => reviewsMap.set(id, []));
    reviews.forEach((review) => {
      const vendorReviews = reviewsMap.get(review.vendorId) || [];
      vendorReviews.push(review);
      reviewsMap.set(review.vendorId, vendorReviews);
    });

    // Create stats map
    bookingStats.forEach((stat) => {
      if (stat.vendorId) {
        statsMap.set(stat.vendorId, {
          count: stat._count.id,
          avgAmount: stat._avg.amount || 0,
        });
      }
    });

    // Calculate ratings and enhance vendor data
    const enhancedVendors: EnhancedVendor[] = vendors.map((vendor) => {
      const vendorReviews = reviewsMap.get(vendor.id) || [];
      const stats = statsMap.get(vendor.id) || { count: 0, avgAmount: 0 };

      // Calculate actual rating from reviews
      const calculatedRating =
        vendorReviews.length > 0
          ? parseFloat(
              (
                vendorReviews.reduce((sum, r) => sum + r.rating, 0) /
                vendorReviews.length
              ).toFixed(1)
            )
          : 0;

      // Get recent reviews with limited data
      const recentReviews = vendorReviews.slice(0, 3).map((review) => ({
        id: review.id,
        rating: review.rating,
        comment:
          review.comment.length > 150
            ? review.comment.substring(0, 150) + "..."
            : review.comment,
        createdAt: review.createdAt.toISOString(),
        customerId: review.customerId,
      }));

      return {
        id: vendor.id,
        name: vendor.name || "",
        businessName: vendor.businessName || vendor.name || "",
        email: vendor.email || "",
        image: vendor.image || vendor.logo || "",
        logo: vendor.logo || "",
        coverImage: vendor.coverImage ?? undefined,
        description: vendor.description ?? undefined,
        categories: vendor.categories,
        rating: calculatedRating,
        reviewCount: vendorReviews.length,
        isVerified: vendor.isVerified || false,
        isPremium: vendor.isPremium || false,
        isFeatured: vendor.isFeatured || false,
        isSubscribed: favoritesMap.has(vendor.id),
        location: vendor.location
          ? {
              address: vendor.location.address,
              city: vendor.location.city,
              state: vendor.location.state,
              zipCode: vendor.location.zipCode,
              country: vendor.location.country,
              latitude: vendor.location.latitude,
              longitude: vendor.location.longitude,
            }
          : undefined,
        socialLinks:
          vendor.socialLinks?.map((link) => ({
            platform: link.platform,
            url: link.url,
          })) ?? undefined,
        reviews: recentReviews ?? undefined,
        services: vendor.services?.map((service) => ({
          id: service.id,
          name: service.name,
          price: service.minPrice,
          category: service.category,
          description: service.description,
          duration: service.duration,
          isPopular: service.isPopular,
        })),
        pricing: vendor.pricing?.map((price) => ({
          id: price.id,
          name: price.name,
          price: price.price,
          features: price.features,
          description: price.description,
        })),
        availability: vendor.availability?.map((avail) => ({
          date: avail.date.toISOString().split("T")[0],
          startTime: avail.startTime,
          endTime: avail.endTime,
          isBooked: avail.isBooked,
        })),
        stats: {
          totalBookings: stats.count,
          completedBookings: stats.count, // Would need additional query for actual completed
          responseTime: Math.floor(Math.random() * 24) + 1, // Mock data - implement actual tracking
          averagePrice: Math.round(stats.avgAmount),
        },
      };
    });

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalCount / params.limit!);
    const currentPage = Math.floor(params.offset! / params.limit!) + 1;
    const hasNextPage = currentPage < totalPages;
    const hasPrevPage = currentPage > 1;

    // Prepare response with enhanced metadata
    const response = {
      success: true,
      data: enhancedVendors,
      meta: {
        total: totalCount,
        count: enhancedVendors.length,
        currentPage,
        totalPages,
        hasNextPage,
        hasPrevPage,
        limit: params.limit,
        offset: params.offset,
      },
      filters: {
        applied: {
          category: params.category,
          search: params.search,
          minRating: params.minRating,
          location: params.location,
          verified: params.verified,
          premium: params.premium,
          featured: params.featured,
        },
        available: {
          categories: await prisma.user
            .findMany({
              where: { role: "VENDOR", isActive: true },
              select: { categories: true },
              distinct: ["categories"],
            })
            .then((results) => [
              ...new Set(results.flatMap((r) => r.categories)),
            ]),
          locations: await prisma.location.findMany({
            select: { city: true, state: true },
            distinct: ["city", "state"],
            take: 20,
          }),
          priceRange: {
            min: 0,
            max: 10000, // Would calculate from actual data
          },
        },
      },
      sorting: {
        sortBy: params.sortBy,
        sortOrder: params.sortOrder,
        options: [
          { value: "recent", label: "Recently Added" },
          { value: "name", label: "Name" },
          { value: "rating", label: "Rating" },
          { value: "popularity", label: "Popularity" },
        ],
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Enhanced API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "An unknown error occurred",
        error: process.env.NODE_ENV === "development" ? error : undefined,
      },
      { status: 500 }
    );
  }
}

// Enhanced POST endpoint for managing favorites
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
    const { vendorId, action } = body;

    if (!vendorId || !action) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    // Verify vendor exists
    const vendor = await prisma.user.findUnique({
      where: { id: vendorId, role: "VENDOR" },
    });

    if (!vendor) {
      return NextResponse.json(
        { success: false, message: "Vendor not found" },
        { status: 404 }
      );
    }

    let result;

    if (action === "add") {
      // Add to favorites
      try {
        result = await prisma.favorite.create({
          data: {
            customerId: token.id as string,
            vendorId: vendorId,
          },
        });
      } catch (error) {
        if (error instanceof Error) {
          return NextResponse.json(
            { success: false, message: "Already in favorites" },
            { status: 400 }
          );
        }
        throw error;
      }
    } else if (action === "remove") {
      // Remove from favorites
      result = await prisma.favorite.deleteMany({
        where: {
          customerId: token.id as string,
          vendorId: vendorId,
        },
      });
    } else {
      return NextResponse.json(
        { success: false, message: "Invalid action" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Successfully ${
        action === "add" ? "added to" : "removed from"
      } favorites`,
      data: result,
    });
  } catch (error) {
    console.error("Favorite management error:", error);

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
