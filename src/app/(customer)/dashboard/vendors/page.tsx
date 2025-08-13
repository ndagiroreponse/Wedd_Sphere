import { VendorSearchComponent } from "@/components/dashboards/customer/VendorSearchComponent";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Find Vendors | Wedding Marketplace",
  description: "Discover wedding vendors for your special day",
};

export default function FindVendorsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VendorSearchComponent />
    </Suspense>
  );
}
