import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../../prisma/client";
import bcrypt from "bcryptjs";
import { Prisma, Role } from "@prisma/client";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = params.id;
  const token = await getToken({ req });

  if (!token || token.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
        vendorProfile: true,
        customerProfile: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const token = await getToken({ req });

  if (!token || token.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { id } = params;
    const formData = await req.formData();

    const body = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      password: (formData.get("password") as string) || undefined,
      role: formData.get("role"),
      phone: (formData.get("phone") as string) || null,
      image: (formData.get("image") as string) || null,
      interests: JSON.parse(
        (formData.get("interests") as string) || "[]"
      ) as string[],
      emailVerified: formData.get("emailVerified")
        ? new Date(formData.get("emailVerified") as string)
        : null,
      phoneVerified: formData.get("phoneVerified")
        ? new Date(formData.get("phoneVerified") as string)
        : null,
    };

    console.log("body", body);

    // Validate input
    if (!body.email || !body.name) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if email is being changed to one that already exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const emailUser = await prisma.user.findUnique({
      where: { email: body.email },
    });

    console.log("emailUser", emailUser);

    if (emailUser && emailUser.id !== id) {
      return NextResponse.json(
        { error: "Email already in use" },
        { status: 400 }
      );
    }

    const updateData: Prisma.UserUpdateInput = {
      name: body.name,
      email: body.email,
      role: body.role as Role,
      phone: body.phone,
      image: body.image,
      interests: body.interests,
      emailVerified: body.emailVerified,
      phoneVerified: body.phoneVerified,
    };

    // Handle verification dates
    const emailVerified = formData.get("emailVerified") as string;
    const phoneVerified = formData.get("phoneVerified") as string;

    if (emailVerified) {
      updateData.emailVerified = new Date(emailVerified);
    }
    if (phoneVerified) {
      updateData.phoneVerified = new Date(phoneVerified);
    }

    // Only update password if provided
    if (body.password) {
      updateData.password = await bcrypt.hash(body.password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
    });

    console.log("updatedUser", updatedUser);
    return NextResponse.json({ success: true, data: updatedUser });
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
  const id = params.id;
  const token = await getToken({ req });

  if (!token || token.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    // Prevent admin from deleting themselves
    if (user.id === token.id) {
      return NextResponse.json(
        { success: false, message: "Cannot delete your own account" },
        { status: 400 }
      );
    }

    await prisma.user.delete({
      where: { id },
    });

    return NextResponse.json(
      { success: true, message: "User deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
