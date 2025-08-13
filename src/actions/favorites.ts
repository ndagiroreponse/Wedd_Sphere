"use server";

import { getServerSession } from "next-auth";
import prisma from "../../prisma/client";
import authOptions from "@/app/api/auth/authOptions";

export const addToFavorites = async (vendorId: string) => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  // Check if the vendor is already in favorites
  const existingFavorite = await prisma.favorite.findFirst({
    where: {
      customerId: session.user.id,
      vendorId,
    },
    include: {
      customer: true,
    },
  });

  if (existingFavorite) {
    return;
  }

  await prisma.favorite.create({
    data: {
      customerId: session.user.id,
      vendorId,
    },
  });
};

export const removeFromFavorites = async (vendorId: string) => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  await prisma.favorite.deleteMany({
    where: {
      customerId: session.user.id,
      vendorId,
    },
  });
};
