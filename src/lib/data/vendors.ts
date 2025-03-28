import prisma from "@/lib/db";
import { Vendor } from "@/types/vendor";

export async function getFeaturedVendors(): Promise<Vendor[]> {
  try {
    const vendors = await prisma.vendor.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      include: {
        reviews: true,
        // pricing: true, // Removed as it does not exist in the Prisma schema
      },
    });
    return vendors as unknown as Vendor[];
  } catch (error) {
    console.error("Error fetching featured vendors:", error);
    return [];
  }
}
