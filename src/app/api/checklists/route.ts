import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../prisma/client";
import { checklistSchema } from "../../../../validations/checklist.schema";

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
      include: {
        items: {
          include: {
            vendor: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ success: true, data: checklists });
  } catch (error) {
    console.error("Error fetching checklists:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch checklists" },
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
    const validatedData = checklistSchema.parse(body);

    const checklist = await prisma.checklist.create({
      data: {
        customerId: token.id,
        title: validatedData.title,
        dueDate: validatedData.dueDate,
        items: {
          create: validatedData.items,
        },
      },
      include: {
        items: true,
      },
    });

    return NextResponse.json(
      { success: true, data: checklist },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating checklist:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create checklist" },
      { status: 500 }
    );
  }
}
