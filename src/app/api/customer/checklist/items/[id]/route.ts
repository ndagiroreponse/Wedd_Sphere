import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../../../prisma/client";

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
    const body = await req.json();

    const id = (await params).id;

    // Verify the item belongs to the customer's checklist
    const checklistItem = await prisma.checklistItem.findFirst({
      where: { id },
      include: {
        checklist: true,
      },
    });

    if (!checklistItem) {
      return NextResponse.json(
        { success: false, message: "Checklist Item not found" },
        { status: 404 }
      );
    }

    const item = await prisma.checklistItem.update({
      where: { id },
      data: {
        title: body.title ? body.title : checklistItem.title,
        isCompleted:
          body.isCompleted !== undefined
            ? body.isCompleted
            : checklistItem.isCompleted,

        dueDate: body.dueDate ? new Date(body.dueDate) : checklistItem.dueDate,
        notes: body.notes ? body.notes : checklistItem.notes,
        checklistId: checklistItem.checklistId,
        vendorId: body.vendorId
          ? body.vendorId
          : checklistItem.checklist.vendorId || checklistItem.vendorId,
      },
    });

    if (checklistItem.vendorId) {
      await prisma.notification.create({
        data: {
          title: "Checklist Item Updated",
          message: `Your assigned checklist item "${item.title}" has been updated successfully.`,
          userId: checklistItem.vendorId,
          type: "NEW_MESSAGE",
        },
      });
    }

    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = await getToken({ req });
  const id = (await params).id;

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    // Verify the item belongs to the customer's checklist
    const checklistItem = await prisma.checklistItem.findFirst({
      where: { id },
    });

    if (!checklistItem) {
      return NextResponse.json(
        { success: false, message: "Checklist Item not found" },
        { status: 404 }
      );
    }

    const deletedItem = await prisma.checklistItem.delete({
      where: { id },
    });

    if (checklistItem.vendorId) {
      await prisma.notification.create({
        data: {
          title: "Checklist Item deleted",
          message: `Your assigned checklist item "${deletedItem.title}" has been deleted successfully.`,
          userId: checklistItem.vendorId,
          type: "NEW_MESSAGE",
        },
      });
    }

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
