import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";
import { Prisma } from "@prisma/client";

export async function GET(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "VENDOR") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const minRating = searchParams.get("minRating");
    const maxRating = searchParams.get("maxRating");
    const unanswered = searchParams.get("unanswered") === "true";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const where: Prisma.ReviewWhereInput = { vendorId: token.id };

    if (minRating) where.rating = { gte: parseInt(minRating) };
    if (maxRating) {
      where.rating = {
        gte: minRating ? parseInt(minRating) : undefined,
        lte: parseInt(maxRating),
      };
    }
    if (unanswered) where.response = null;

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        skip,
        take: limit,
        include: {
          vendor: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.review.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      data: reviews,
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

export async function POST(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "VENDOR") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { reviewId, response } = await req.json();

    const review = await prisma.review.update({
      where: { id: reviewId, vendorId: token.id },
      data: { response },
      include: { vendor: true },
    });

    // TODO: Send notification to customer

    return NextResponse.json({ success: true, data: review });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
