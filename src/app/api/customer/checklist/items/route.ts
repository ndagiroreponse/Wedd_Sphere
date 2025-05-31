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

    if (body.checklistId) {
      const checklist = await prisma.checklist.findFirst({
        where: { id: body.checklistId },
      });

      if (!checklist) {
        return NextResponse.json(
          { success: false, message: "Checklist not found" },
          { status: 404 }
        );
      }

      const item = await prisma.checklistItem.create({
        data: {
          title: body.item.title,
          dueDate: body.item.dueDate ? new Date(body.item.dueDate) : undefined,
          category: body.item.category || "",
          checklistId: body.checklistId || checklist?.id,
          vendorId: checklist.vendorId || body.vendor.id,
        },
      });

      if (checklist.vendorId) {
        await prisma.notification.create({
          data: {
            title: "New Checklist Assigned",
            message: `You have been assigned a new checklist: ${checklist.title}`,
            userId: checklist.vendorId,
            type: "NEW_MESSAGE",
          },
        });
      }

      return NextResponse.json({ success: true, data: item }, { status: 201 });
    } else {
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
        data: { ...body, checklistId: checklist.id, vendorId: body.vendor.id },
      });

      if (checklist.vendorId) {
        await prisma.notification.create({
          data: {
            title: "New Checklist Assigned",
            message: `You have been assigned a new checklist: ${checklist.title}`,
            userId: checklist.vendorId,
            type: "NEW_MESSAGE",
          },
        });
      }

      return NextResponse.json({ success: true, data: item }, { status: 201 });
    }
  } catch (error) {
    console.log("Error creating checklist item:", error);
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
