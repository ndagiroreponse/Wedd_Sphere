import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";
import { AddChecklistItemType } from "@/types/checklist";

export async function GET(req: NextRequest) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const checklists = await prisma.checklist.findMany({
      where: { customerId: token.id },
      orderBy: { createdAt: "desc" },
      include: {
        items: { orderBy: { createdAt: "desc" } },
        vendor: true,
      },
    });

    if (!checklists) {
      return NextResponse.json(
        { success: false, message: "No checklists found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: checklists });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Server error",
      },
      { status: 500 }
    );
  }
}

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

    // Validate required fields
    if (!body.title) {
      return NextResponse.json(
        { success: false, message: "Title is required" },
        { status: 400 }
      );
    }

    // Prepare the data for Prisma - include items in the initial create
    const checklistData = {
      title: body.title,
      description: body.description || undefined,
      dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
      category: body.category || undefined,
      priority: body.priority,
      isImportant: Boolean(body.isImportant),
      customerId: token.id,
      vendorId: body.vendor?.id || undefined,
      items: {
        create:
          body.items?.map((item: AddChecklistItemType) => ({
            title: item.title,
            notes: item.notes || undefined,
            dueDate: item.dueDate ? new Date(item.dueDate) : undefined,
            category: item.category || undefined,
            vendorId: item.vendorId || undefined,
          })) || [],
      },
    };

    // Create checklist with nested items in one transaction
    const newChecklist = await prisma.checklist.create({
      data: checklistData,
    });

    // Save notifications for the vendor asigned and the user
    if (newChecklist.vendorId) {
      await prisma.notification.create({
        data: {
          title: "New Checklist Assigned",
          message: `You have been assigned a new checklist: ${newChecklist.title}`,
          userId: newChecklist.vendorId,
          type: "NEW_MESSAGE",
        },
      });
    }

    return NextResponse.json(
      { success: true, data: newChecklist },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating checklist:", error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Server error",
      },
      { status: 500 }
    );
  }
}
