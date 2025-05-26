import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "../../../../../prisma/client";
import { createNotification } from "@/actions/notifications";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate input
    if (!body.email) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email already in use" },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(body.password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        ...body,
        password: hashedPassword,
        role: body.role || "CUSTOMER",
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User not created" },
        { status: 500 }
      );
    }

    await createNotification(
      user.id,
      "NEW_MESSAGE",
      "Welcome to Wedding Vendor Marketplace!",
      `Welcome to Wedding Vendor Marketplace!`,
      user.id
    );

    return NextResponse.json(
      { message: "User created. Verification email sent.", userId: user.id },
      { status: 201 }
    );
  } catch (error) {
    console.log("Error creating user:", error);
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
