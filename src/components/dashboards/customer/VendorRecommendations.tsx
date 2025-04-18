"use client";

import React, { useEffect, useState } from "react";
import Card from "@/components/ui/cards/Card";
import { Star } from "lucide-react";
import VendorCard from "@/components/vendors/VendorCard";
import { Vendor } from "@/types/vendor";
import { apiFetch } from "@/lib/api";

const VendorRecommendations = () => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedVendors = async () => {
      setLoading(true);
      const response = await apiFetch<Vendor[]>("vendors/featured");
      if (response.success && response.data) {
        setVendors(response.data);
      }
      setLoading(false);
    };

    fetchFeaturedVendors();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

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
