"use server";

import authOptions from "@/app/api/auth/authOptions";
import { getServerSession } from "next-auth";
import prisma from "../../prisma/client";

export const checkBookingEligibility = async (vendorId: string) => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const vendor = await prisma.user.findUnique({
    where: { id: vendorId, role: "VENDOR", isActive: true },
    include: {
      availability: {
        where: {
          isBooked: false,
          date: { gte: new Date() },
        },
      },
    },
  });

  if (!vendor) {
    return false;
  }

  // Check if vendor has availability
  return vendor.availability.length > 0;
};
