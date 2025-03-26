import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import VendorProfile from "@/components/vendors/VendorProfile";

export default async function VendorPage({
  params,
}: {
  params: { vendorId: string };
}) {
  const vendor = await prisma.vendor.findUnique({
    where: { id: params.vendorId },
    include: {
      user: { select: { name: true } },
      services: true,
      pricing: true,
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
      <VendorProfile vendor={vendor} />
    </div>
  );
}
