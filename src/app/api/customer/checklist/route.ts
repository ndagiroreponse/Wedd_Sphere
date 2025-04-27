import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";

export async function GET(req: NextRequest) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const checklist = await prisma.checklist.findFirst({
      where: { customerId: token.id },
      include: {
        items: {
          orderBy: { isCompleted: "asc" },
        },
      },
    });

    return NextResponse.json({ success: true, data: checklist });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
