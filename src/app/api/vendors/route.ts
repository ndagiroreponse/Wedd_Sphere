import { NextResponse } from "next/server";
import prisma from "../../../../prisma/client";

export async function GET() {
  try {
    const vendors = await prisma.user.findMany({
      where: { role: "VENDOR" },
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
