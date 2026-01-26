import { NextResponse } from "next/server";
import prisma from "../../../../prisma/client";
import { Category } from "@prisma/client";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  try {
    const category = searchParams.get("category") as Category | null;
    const location = searchParams.get("location");
    const minPrice = Number(searchParams.get("minPrice")) || 0;
    const maxPrice = Number(searchParams.get("maxPrice")) || 5000;
    const minRating = Number(searchParams.get("minRating")) || 0;

    const vendors = await prisma.user.findMany({
      where: {
        role: "VENDOR",
        ...(category && { categories: { has: category } }),
        ...(location && { location: { city: location } }),
        ...(minRating > 0 && { rating: { gte: minRating } }),
      },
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
