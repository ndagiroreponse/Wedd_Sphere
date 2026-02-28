import { NextResponse } from "next/server";
import prisma from "../../../../../prisma/client";
import { Category } from "@prisma/client";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  try {
    const categoryParam = searchParams.get("category");
    const service = searchParams.get("service");

    // Build where clause for services based on filters
    const serviceWhere: {
      vendorId?: { in: string[] };
      name?: { contains: string; mode: "insensitive" };
    } = {};

    // If category is provided, filter vendors by category and get their services
    if (categoryParam) {
      const vendorsInCategory = await prisma.user.findMany({
        where: {
          role: "VENDOR",
          categories: { has: categoryParam as Category },
        },
        select: { id: true },
      });
      const vendorIds = vendorsInCategory.map((v) => v.id);
      serviceWhere.vendorId = { in: vendorIds };
    }

    // If service is provided, filter by service name
    if (service) {
      serviceWhere.name = {
        contains: service,
        mode: "insensitive",
      };
    }

    // Get the maximum price from all available services
    const maxPriceService = await prisma.service.findFirst({
      where: serviceWhere,
      select: { maxPrice: true },
      orderBy: { maxPrice: "desc" },
    });

    const maxPrice = maxPriceService?.maxPrice || 1000000; // Default fallback

    return NextResponse.json({ maxPrice });
  } catch (error) {
    console.error("Error fetching price stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch price statistics", maxPrice: 1000000 },
      { status: 500 },
    );
  }
}
