import { Metadata } from "next";
import VendorDirectory from "@/components/customer/VendorDirectory";

export const metadata: Metadata = {
  title: "Vendor Dashboard | Wedding Vendor Marketplace",
  description: "Manage your wedding services business",
};

export default function VendorDashboard() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-bold mb-6">Wedding Vendor Directory</h1>
      <VendorDirectory />
    </div>
  );
}
