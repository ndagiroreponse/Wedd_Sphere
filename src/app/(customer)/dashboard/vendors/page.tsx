import { VendorSearchComponent } from "@/components/dashboards/customer/VendorSearchComponent";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Find Vendors | Wedding Marketplace",
  description: "Discover wedding vendors for your special day",
};

export default function FindVendorsPage() {
  return <VendorSearchComponent />;
}
