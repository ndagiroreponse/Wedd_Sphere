import { NextResponse } from "next/server";
import prisma from "../../../../prisma/client";

export async function GET() {
  try {
    const vendors = await prisma.user.findMany({
      where: { role: "VENDOR" },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        businessName: true,
        description: true,
        categories: true,
        rating: true,
        reviewCount: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
      take: 50, // Limit for dropdown
      orderBy: { createdAt: "desc" },
    });

    if (!vendors) {
      return NextResponse.json({ error: "No vendors found" }, { status: 404 });
    }

    return NextResponse.json({ vendors });
  } catch (error) {
    console.error("Error fetching vendors:", error);
    return NextResponse.json(
      { error: "Failed to fetch vendors" },
      { status: 500 }
    );
  }
}
