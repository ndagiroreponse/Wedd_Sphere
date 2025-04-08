"use server";

import React from "react";
import Card from "@/components/ui/cards/Card";
import { Star } from "lucide-react";
import VendorCard from "@/components/vendors/VendorCard";
import { getFeaturedVendors } from "@/lib/data/vendors";

const VendorRecommendations = async () => {
  const vendors = await getFeaturedVendors();

  return (
    <Card title="Vendor Recommendations" icon={<Star className="h-5 w-5" />}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {vendors.map((vendor) => (
          <VendorCard key={vendor.id} vendor={vendor} />
        ))}
      </div>
    </Card>
  );
};

export default VendorRecommendations;
