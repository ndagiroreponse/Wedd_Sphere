import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../../../prisma/client";
import { getToken } from "next-auth/jwt";

export async function GET() {
  try {
    // Get current health status for all services
    const healthData = await prisma.platformHealth.findMany({
      orderBy: {
        serviceName: "asc",
      },
    });

    // Get recent incidents (last 24 hours)
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    const incidents = await prisma.healthIncident.findMany({
      where: {
        createdAt: {
          gte: twentyFourHoursAgo,
        },
        status: {
          not: "RESOLVED",
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 3,
    });

    return NextResponse.json({
      status: "success",
      data: {
        services: healthData,
        incidents,
      },
    });
  } catch (error) {
    console.error("Error fetching platform health:", error);
    return NextResponse.json(
      { status: "error", message: "Failed to fetch platform health data" },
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

    // Basic validation
    if (!body.serviceName || !body.uptime || !body.response) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    const existingService = await prisma.platformHealth.findUnique({
      where: { serviceName: body.serviceName },
    });

    if (existingService) {
      return NextResponse.json(
        { success: false, message: "Service already exists" },
        { status: 400 }
      );
    }

    const newService = await prisma.platformHealth.create({
      data: {
        serviceName: body.serviceName,
        uptime: parseFloat(body.uptime),
        response: parseFloat(body.response),
        status: body.status || "OPERATIONAL",
        lastChecked: new Date(), // Add this line to set the lastChecked property to the current date and time
      },
    });

    return NextResponse.json(
      { success: true, data: newService },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
