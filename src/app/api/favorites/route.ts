import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../prisma/client";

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

    // Check if already favorited
    const existingFavorite = await prisma.favorite.findFirst({
      where: {
        customerId: token.id,
        vendorId,
      },
    });

    if (existingFavorite) {
      return NextResponse.json(
        { success: false, message: "Already in favorites" },
        { status: 400 }
      );
    }

    const favorite = await prisma.favorite.create({
      data: {
        customerId: token.id,
        vendorId,
      },
    });

    return NextResponse.json(
      { success: true, data: favorite },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function DELETE(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "CUSTOMER") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { vendorId } = await req.json();

    await prisma.favorite.deleteMany({
      where: {
        customerId: token.id,
        vendorId,
      },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
