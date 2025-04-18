import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../../prisma/client";
import { vendorSchema } from "../../../../validations/vendor.schema";
import { Prisma, Category } from "@prisma/client";
import { getToken } from "next-auth/jwt";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const category = searchParams.get("category");
    const location = searchParams.get("location");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const sort = searchParams.get("sort") || "rating";
    const order = searchParams.get("order") || "desc";

    const skip = (page - 1) * limit;

    const where: Prisma.VendorWhereInput = {};

    if (category) {
      where.categories = {
        hasSome: [category as Category],
      };
    }

    if (location) {
      where.location = {
        OR: [
          { city: { contains: location, mode: "insensitive" } },
          { state: { contains: location, mode: "insensitive" } },
        ],
      };
    }

    if (minPrice || maxPrice) {
      where.services = {
        some: {
          price: {
            gte: minPrice ? parseFloat(minPrice) : undefined,
            lte: maxPrice ? parseFloat(maxPrice) : undefined,
          },
        },
      };
    }

    const [vendors, total] = await Promise.all([
      prisma.vendor.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sort]: order,
        },
        include: {
          services: true,
          location: true,
          reviews: {
            select: {
              rating: true,
            },
          },
        },
      }),
      prisma.vendor.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      data: vendors,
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
  const token = await getToken({ req: req });

  // Check if the user is authenticated
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 404 });
  }

  const userEmail = token.email as string;

  // Find the user by email
  const user = await prisma.user.findUnique({
    where: { email: userEmail },
  });

  if (!user) {
    throw new Error("User not found");
  }

  try {
    const body = await req.json();
    const validatedData = vendorSchema.parse(body);

    const existingVendor = await prisma.vendor.findUnique({
      where: { userId: user.id },
    });

    if (existingVendor) {
      return NextResponse.json(
        { success: false, message: "Vendor profile already exists" },
        { status: 400 }
      );
    }

    const vendor = await prisma.vendor.create({
      data: {
        userId: user.id,
        businessName: validatedData.businessName,
        description: validatedData.description,
        categories: (validatedData.categories ?? []).map(
          (cat: string) => cat as Category
        ),
        location: {
          create: {
            address: validatedData.location?.address ?? "",
            city: validatedData.location?.city ?? "",
            state: validatedData.location?.state ?? "",
            zipCode: validatedData.location?.zipCode ?? "",
            country: validatedData.location?.country ?? "",
          },
        },
        services: {
          create: validatedData.services,
        },
        pricing: {
          create: validatedData.pricing,
        },
      },
      include: {
        services: true,
        pricing: true,
        location: true,
      },
    });

    return NextResponse.json({ success: true, data: vendor }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
