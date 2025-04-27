import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../../prisma/client";

export async function POST(req: NextRequest) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();

    // Get the customer's checklist
    const checklist = await prisma.checklist.findFirst({
      where: { customerId: token.id },
    });

    if (!checklist) {
      return NextResponse.json(
        { success: false, message: "Checklist not found" },
        { status: 404 }
      );
    }

    const item = await prisma.checklistItem.create({
      data: {
        checklistId: checklist.id,
        title: body.title,
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        notes: body.notes,
      },
    });

    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
