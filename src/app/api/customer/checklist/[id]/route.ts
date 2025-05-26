import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../../prisma/client";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const id = (await params).id;

    // Verify the item belongs to the customer's checklist
    const checklist = await prisma.checklist.findFirst({
      where: { id: id },
    });

    if (!checklist) {
      return NextResponse.json(
        { success: false, message: "Checklist not found" },
        { status: 404 }
      );
    }

    // Delete the checklist items

    await prisma.checklistItem.deleteMany({
      where: { checklistId: id },
    });

    await prisma.checklist.delete({
      where: { id: id },
    });

    return NextResponse.json(
      { success: true, message: "Item deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.log("Error deleting checklist:", error);
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const id = (await params).id;

    const body = await req.json();

    // Get the customer's checklist
    const checklist = await prisma.checklist.findFirst({
      where: { id: id },
    });

    if (!checklist) {
      return NextResponse.json(
        { success: false, message: "Checklist not found" },
        { status: 404 }
      );
    }

    // Update checklist title or other properties
    const updatedChecklist = await prisma.checklist.update({
      where: { id: checklist.id },
      data: {
        title: body.title || checklist.title,
        isCompleted:
          body.isCompleted !== undefined
            ? body.isCompleted
            : checklist.isCompleted,
        dueDate: body.dueDate ? new Date(body.dueDate) : checklist.dueDate,
      },
    });

    return NextResponse.json({ success: true, data: updatedChecklist });
  } catch (error) {
    console.error("Error updating checklist:", error);
    if (error instanceof Error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { success: false, message: "An unknown error occurred" },
      { status: 500 }
    );
  }
}
