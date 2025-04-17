import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import nodemailer from "nodemailer";
import prisma from "../../../../../prisma/client";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    console.log("Request body:", body); // Log the request body for debugging

    // Validate input
    if (!body.email || !body.password || !body.name) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: body.email },
    });

    console.log("Existing user:", existingUser);

    if (existingUser) {
      return NextResponse.json(
        { error: "Email already in use" },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(body.password, 10);

    console.log("Hashed password:", hashedPassword);

    // Create user
    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        password: hashedPassword,
        role: body.role || "CUSTOMER",
      },
    });

    console.log("Created user:", user);

    // Generate OTP
    const otp = crypto.randomInt(100000, 999999).toString();
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    console.log("Generated OTP:", otp);

    await prisma.verificationToken.create({
      data: {
        identifier: user.email!,
        token: otp,
        expires,
      },
    });

    // Send verification email
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: user.email!,
      subject: "Verify your Wedding Vendor Marketplace account",
      html: `
        <div>
          <h1>Welcome to Wedding Vendor Marketplace!</h1>
          <p>Your verification code is: <strong>${otp}</strong></p>
          <p>This code will expire in 15 minutes.</p>
        </div>
      `,
    });

    console.log("User verification email sent to:", user.email);

    return NextResponse.json(
      { message: "User created. Verification email sent.", userId: user.id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in registration:", error); // Log the error for debugging
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
