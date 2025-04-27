import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";

export async function POST(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "CUSTOMER") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { vendorId, email } = await req.json();

    // Validate email
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { success: false, message: "Invalid email" },
        { status: 400 }
      );
    }

    // Check if vendor exists
    const vendor = await prisma.user.findUnique({
      where: { id: vendorId, role: "VENDOR" },
    });

    if (!vendor) {
      return NextResponse.json(
        { success: false, message: "Vendor not found" },
        { status: 404 }
      );
    }

    // Create referral
    const referral = await prisma.referral.create({
      data: {
        referredBy: token.id,
        referralCode: email,
        vendorId,
      },
    });

    return NextResponse.json(
      { success: true, data: referral },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
