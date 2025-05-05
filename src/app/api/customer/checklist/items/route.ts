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

    console.log("Request body:", body);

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

    console.log("Checklist found:", checklist);

    const item = await prisma.checklistItem.create({
      data: { ...body, checklistId: checklist.id, vendorId: body.vendor.id },
    });

    console.log("Created checklist item:", item);

    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (error) {
    console.log("Error creating checklist item:", error);
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
