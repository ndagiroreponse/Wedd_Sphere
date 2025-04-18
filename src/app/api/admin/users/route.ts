import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";
import { Prisma, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

export async function GET(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const role = searchParams.get("role");
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {};

    if (role) {
      where.role = role as Role;
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          email: true,
          interests: true,
          role: true,
          createdAt: true,
          vendorProfile: {
            select: {
              businessName: true,
            },
          },
          customerProfile: {
            select: {
              weddingDate: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.user.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      data: users,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function POST(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const formData = await req.formData();
    const body = Object.fromEntries(formData.entries());
    const imageFile = formData.get("image") as File;

    // Validate input
    if (!body.email || !body.password || !body.name) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const email = body.email instanceof File ? "" : body.email;
    const name = typeof body.name === "string" ? body.name : "";
    const phone = body.phone instanceof File ? "" : body.phone;
    const interests = body.interests instanceof File ? "" : body.interests;
    const password = body.password instanceof File ? "" : body.password;
    const role = body.role instanceof File ? "" : body.role;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email already in use" },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    let imageUrl = "";
    if (imageFile) {
      // In production, upload to cloud storage and get URL
      // For demo, we'll just store a placeholder
      imageUrl = `/uploads/${Date.now()}-${imageFile.name}`;
    }

    // Create the user
    const user = await prisma.user.create({
      data: {
        name: name,
        email: email,
        role: role ? (role as Role) : Role.CUSTOMER,
        phone: phone || null,
        image: imageUrl || null,
        interests: interests ? interests.split(",") : [],
        password: hashedPassword,
      },
    });

    return NextResponse.json({ success: true, data: user }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return NextResponse.json(
          { success: false, message: "Email already exists" },
          { status: 400 }
        );
      }
    }
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
