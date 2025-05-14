import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";
import { createNotification } from "@/actions/notifications";

export async function POST(req: NextRequest) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { vendorId, rating, comment } = await req.json();

    const review = await prisma.review.create({
      data: {
        vendorId: vendorId,
        customerId: token.id,
        rating,
        comment,
      },
    });

    // Update the vendor's average rating
    const vendor = await prisma.user.findUnique({
      where: { id: vendorId },
    });

    if (vendor) {
      const totalRating = vendor.rating || 0;
      const reviewCount = vendor.reviewCount ?? 0;

      const averageRating = totalRating / reviewCount;

      await prisma.user.update({
        where: { id: vendorId },
        data: {
          rating: averageRating,
          reviewCount: vendor.reviewCount,
          reviews: { connect: { id: review.id } },
        },
      });
    }

    await createNotification(
      vendorId,
      "REVIEW",
      "New Review",
      `You received a new review from ${token.name}.`,
      review.id
    );

    return NextResponse.json({ success: true, data: review }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
