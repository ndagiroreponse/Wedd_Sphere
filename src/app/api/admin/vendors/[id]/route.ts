import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../../prisma/client";
import { Prisma } from "@prisma/client";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const token = await getToken({ req });
  const { id } = await params;

  if (!token || token.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const vendor = await prisma.user.findUnique({
      where: {
        id: id,
        role: "VENDOR",
      },
      include: {
        services: true,
        reviews: true,
        location: true,
        bookings: true,
        socialLinks: true,
      },
    });

    if (!vendor) {
      return NextResponse.json(
        { success: false, message: "Vendor not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: vendor });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const token = await getToken({ req });
  const { id } = await params;

  if (!token || token.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { action } = await req.json();
    const updateData: Prisma.UserUpdateInput = {};

    if (action === "approve") {
      updateData.status = "APPROVED";
      updateData.isApproved = true;
    } else if (action === "feature") {
      updateData.isFeatured = true;
    } else if (action === "suspend") {
      updateData.status = "SUSPENDED";
    } else if (action === "reinstate") {
      updateData.status = "APPROVED";
    }

    const updatedVendor = await prisma.user.update({
      where: {
        id: id,
        role: "VENDOR",
      },
      data: updateData,
    });

    return NextResponse.json({ success: true, data: updatedVendor });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const token = await getToken({ req });
  const { id } = await params;

  if (!token || token.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    // First delete related vendor data
    await prisma.$transaction([
      prisma.service.deleteMany({ where: { vendorId: id } }),
      prisma.pricing.deleteMany({ where: { vendorId: id } }),
      prisma.availability.deleteMany({ where: { vendorId: id } }),
      prisma.socialLink.deleteMany({ where: { vendorId: id } }),
      prisma.location.deleteMany({ where: { vendorId: id } }),
    ]);

    // Then delete the user (vendor)
    await prisma.user.delete({
      where: { id: id },
    });

    return NextResponse.json(
      { success: true, message: "Vendor deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
