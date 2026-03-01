import { NextResponse } from "next/server";
import prisma from "../../../../prisma/client";
import { Category, Role } from "@prisma/client";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  try {
    const categoryParam = searchParams.get("category");
    const location = searchParams.get("location");
    const minPrice = Number(searchParams.get("minPrice")) || 0;
    const maxPrice = Number(searchParams.get("maxPrice")) || 5000;
    const minRating = Number(searchParams.get("minRating")) || 0;
    const service = searchParams.get("service");

    // Build where clause conditions
    const whereConditions: {
      role: Role;
      categories?: { has: Category };
      location?: { city: string };
      rating?: { gte: number };
      id?: { in: string[] };
    } = {
      role: Role.VENDOR,
    };

    // Add category filter if provided
    if (categoryParam) {
      whereConditions.categories = { has: categoryParam as Category };
    }

    // Add location filter if provided
    if (location) {
      whereConditions.location = { city: location };
    }

    // Add rating filter if provided
    if (minRating > 0) {
      whereConditions.rating = { gte: minRating };
    }

    // If service filter is applied, get vendor IDs that have this service
    let vendorIdsWithService: string[] | undefined;
    if (service) {
      const servicesFound = await prisma.service.findMany({
        where: {
          name: {
            contains: service,
            mode: "insensitive",
          },
        },
        select: {
          vendorId: true,
        },
        distinct: ["vendorId"],
      });
      vendorIdsWithService = servicesFound.map((s) => s.vendorId);

      // If no vendors have the service, return empty array
      if (vendorIdsWithService.length === 0) {
        return NextResponse.json([]);
      }

      // Add service vendor filter
      whereConditions.id = { in: vendorIdsWithService };
    }

    // Fetch vendors with all filters applied
    const vendors = await prisma.user.findMany({
      where: whereConditions,
      include: {
        services: {
          where: {
            minPrice: { gte: minPrice },
            maxPrice: { lte: maxPrice },
          },
          orderBy: { minPrice: "asc" },
        },
        location: true,
        reviews: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(vendors);
  } catch (error) {
    console.error("Error fetching vendors:", error);
    return NextResponse.json(
      { error: "Failed to fetch vendors" },
      { status: 500 },
    );
  }
}
