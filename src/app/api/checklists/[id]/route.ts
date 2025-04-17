import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";
import { checklistSchema } from "../../../../../validations/checklist.schema";

export async function GET(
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
    const checklist = await prisma.checklist.findUnique({
      where: { id: params.id },
      include: {
        items: {
          include: {
            vendor: true,
          },
        },
      },
    });

    if (!checklist) {
      return NextResponse.json(
        { success: false, message: "Checklist not found" },
        { status: 404 }
      );
    }

    if (checklist.customerId !== token.id) {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true, data: checklist });
  } catch (error) {
    console.error("Error fetching checklist:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch checklist" },
      { status: 500 }
    );
  }
}

export async function PUT(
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
    const body = await req.json();
    const validatedData = checklistSchema.parse(body);

    const checklist = await prisma.checklist.findUnique({
      where: { id: params.id },
    });

    if (!checklist) {
      return NextResponse.json(
        { success: false, message: "Checklist not found" },
        { status: 404 }
      );
    }

    if (checklist.customerId !== token.id) {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    const updatedChecklist = await prisma.checklist.update({
      where: { id: params.id },
      data: {
        title: validatedData.title,
        dueDate: validatedData.dueDate,
        isCompleted: validatedData.isCompleted,
      },
      include: {
        items: true,
      },
    });

    return NextResponse.json({ success: true, data: updatedChecklist });
  } catch (error) {
    console.error("Error updating checklist:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update checklist" },
      { status: 500 }
    );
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
    const checklist = await prisma.checklist.findUnique({
      where: { id: params.id },
    });

    if (!checklist) {
      return NextResponse.json(
        { success: false, message: "Checklist not found" },
        { status: 404 }
      );
    }

    if (checklist.customerId !== token.id) {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    await prisma.checklist.delete({
      where: { id: params.id },
    });

    return NextResponse.json(
      { success: true, message: "Checklist deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting checklist:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete checklist" },
      { status: 500 }
    );
  }
}
