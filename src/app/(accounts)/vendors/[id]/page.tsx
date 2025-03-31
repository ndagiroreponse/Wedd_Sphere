import { notFound } from "next/navigation";
import VendorProfile from "@/components/vendors/VendorProfile";
import { Vendor } from "@/types/vendor";
import prisma from "../../../../../prisma/client";

export default async function VendorPage({
  params,
}: {
  params: { id: string };
}) {
  const vendor = await prisma.vendor.findUnique({
    where: { id: params.id },
    include: {
      user: { select: { name: true } },
      services: true,
      // pricing: true, // Removed as it does not exist in VendorInclude
      reviews: {
        include: {
          user: { select: { name: true } },
        },
      },
    },
  });

  if (!vendor) return notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <VendorProfile vendor={vendor as unknown as Vendor} />
    </div>
  );
}
