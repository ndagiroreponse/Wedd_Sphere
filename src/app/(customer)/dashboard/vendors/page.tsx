import { Metadata } from "next";
import { SearchInput } from "@/components/ui/search-input";
import { Button } from "@/components/ui/button";
import { Filter } from "lucide-react";
import { VendorSearchFilters } from "@/components/dashboards/customer/VendorSearchFilters";
import { VendorGrid } from "@/components/dashboards/customer/VendorGrid";

export const metadata: Metadata = {
  title: "Find Vendors | Wedding Marketplace",
  description: "Discover wedding vendors for your special day",
};

export default function FindVendorsPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <h1 className="text-3xl font-bold">Find Wedding Vendors</h1>
        <div className="flex items-center space-x-2">
          <SearchInput placeholder="Search vendors..." className="max-w-xs" />
          <Button variant="outline">
            <Filter className="mr-2 h-4 w-4" />
            Filters
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1">
          <VendorSearchFilters />
        </div>
        <div className="lg:col-span-3">
          <VendorGrid />
        </div>
      </div>
    </div>
  );
}
