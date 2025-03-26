import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const searchQuery = searchParams.get("query");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");

    const where: {
      category?: string;
      businessName?: { contains: string; mode: "insensitive" };
      pricing?: {
        some: {
          price: {
            gte?: number;
            lte?: number;
          };
        };
      };
    } = {};

    if (category) where.category = category;
    if (searchQuery)
      where.businessName = { contains: searchQuery, mode: "insensitive" };
    if (minPrice || maxPrice) {
      where.pricing = {
        some: {
          price: {
            gte: minPrice ? Number(minPrice) : undefined,
            lte: maxPrice ? Number(maxPrice) : undefined,
          },
        },
      };
    }

    const vendors = await prisma.vendor.findMany({
      where,
      include: {
        user: { select: { name: true, email: true } },
        services: true,
        pricing: true,
        reviews: true,
      },
    });

    return NextResponse.json(vendors);
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "VENDOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const vendor = await prisma.vendor.create({
      data: {
        ...body,
        userId: session.user.id,
      },
    });

    return NextResponse.json(vendor);
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
