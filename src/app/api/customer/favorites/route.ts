import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";

export async function GET(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "CUSTOMER") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || "vendors";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    if (type === "vendors") {
      const [favorites, total] = await Promise.all([
        prisma.favorite.findMany({
          where: { customerId: token.id },
          skip,
          take: limit,
          include: {
            user: true,
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.favorite.count({ where: { customerId: token.id } }),
      ]);

      const totalPages = Math.ceil(total / limit);

      return NextResponse.json({
        success: true,
        data: favorites.map((f) => f.user),
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      });
    } else if (type === "services") {
      // Similar implementation for services
      // ...
    }

    return NextResponse.json(
      { success: false, message: "Invalid type parameter" },
      { status: 400 }
    );
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function POST(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "CUSTOMER") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { vendorId } = await req.json();

    // Check if favorite already exists
    const existingFavorite = await prisma.favorite.findFirst({
      where: {
        customerId: token.id,
        vendorId,
      },
    });

    if (existingFavorite) {
      await prisma.favorite.delete({
        where: { id: existingFavorite.id },
      });
      return NextResponse.json(
        { success: true, message: "Removed from favorites", isFavorite: false },
        { status: 200 }
      );
    }

    await prisma.favorite.create({
      data: {
        customerId: token.id,
        vendorId,
      },
    });

    return NextResponse.json(
      { success: true, message: "Added to favorites", isFavorite: true },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
