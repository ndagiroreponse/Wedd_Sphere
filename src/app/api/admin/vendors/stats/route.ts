import { NextResponse } from "next/server";
import prisma from "../../../../../../prisma/client";

export async function GET() {
  try {
    const [
      totalVendors,
      pendingVendors,
      featuredVendors,
      activeVendors,
      topRatedVendors,
    ] = await Promise.all([
      prisma.user.count({ where: { role: "VENDOR" } }),
      prisma.user.count({
        where: {
          role: "VENDOR",
          status: "PENDING",
        },
      }),
      prisma.user.count({
        where: {
          role: "VENDOR",
          isFeatured: true,
        },
      }),
      prisma.user.count({
        where: {
          role: "VENDOR",
          status: "APPROVED",
        },
      }),
      prisma.user.count({
        where: {
          role: "VENDOR",
          rating: { gte: 4 },
        },
      }),
    ]);

    return NextResponse.json({
      data: {
        totalVendors,
        pendingVendors,
        featuredVendors,
        activeVendors,
        topRatedVendors,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
