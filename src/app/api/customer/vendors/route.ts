import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";
import { Category, Prisma } from "@prisma/client";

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
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const category = searchParams.get("category");
    const minRating = parseFloat(searchParams.get("minRating") || "0");
    const maxPrice = parseFloat(searchParams.get("maxPrice") || "0");
    const search = searchParams.get("search");
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = { role: "VENDOR", isActive: true };

    if (category) where.categories = { has: category as Category };
    if (minRating > 0) where.rating = { gte: minRating };
    if (maxPrice > 0) {
      where.services = { some: { price: { lte: maxPrice } } };
    }
    if (search) {
      where.OR = [
        { businessName: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const [vendors, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        include: {
          services: true,
          reviews: true,
          location: true,
        },
        orderBy: { rating: "desc" },
      }),
      prisma.user.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      data: vendors,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
