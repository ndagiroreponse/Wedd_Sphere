import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../../../prisma/client";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const token = await getToken({ req });

  console.log("Token:", token);

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();

    console.log("Request Body:", body);

    // Verify the item belongs to the customer's checklist
    const checklist = await prisma.checklist.findFirst({
      where: { customerId: token.id },
    });

    console.log("Checklist:", checklist);

    if (!checklist) {
      return NextResponse.json(
        { success: false, message: "Checklist not found" },
        { status: 404 }
      );
    }

    const item = await prisma.checklistItem.update({
      where: { id: params.id, checklistId: checklist.id },
      data: {
        title: body.title,
        isCompleted: body.isCompleted,
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        notes: body.notes,
        vendorId: body.vendorId,
      },
    });

    console.log("Updated Item:", item);

    return NextResponse.json({ success: true, data: item });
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

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    // Verify the item belongs to the customer's checklist
    const checklist = await prisma.checklist.findFirst({
      where: { customerId: token.id },
    });

    if (!checklist) {
      return NextResponse.json(
        { success: false, message: "Checklist not found" },
        { status: 404 }
      );
    }

    await prisma.checklistItem.delete({
      where: { id: params.id, checklistId: checklist.id },
    });

    return NextResponse.json(
      { success: true, message: "Item deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
