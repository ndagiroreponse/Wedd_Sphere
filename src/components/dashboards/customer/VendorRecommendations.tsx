"use client";

import React, { useEffect, useState, useCallback } from "react";
import Card from "@/components/ui/cards/Card";
import { Star } from "lucide-react";
import { VendorCard } from "@/components/vendors/VendorCard";
import { useToast } from "@/components/toast-provider";
import { Vendor } from "@/types/vendor";

const VendorRecommendations = () => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchFeaturedVendors = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/customer/vendors/featured");
      if (!response.ok) throw new Error("Failed to fetch vendors");
      const { data } = await response.json();

      setVendors(Array.isArray(data) ? data : []);
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to load vendors",
        type: "error",
      });
      setVendors([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchFeaturedVendors();
  }, [fetchFeaturedVendors]);

  if (loading) {
    return (
      <Card title="Vendor Recommendations" icon={<Star className="h-5 w-5" />}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((id) => (
            <div
              key={id}
              className="h-64 bg-gray-100 rounded-lg animate-pulse"
            ></div>
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card title="Vendor Recommendations" icon={<Star className="h-5 w-5" />}>
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((id) => (
            <div
              key={id}
              className="h-64 bg-gray-100 rounded-lg animate-pulse"
            ></div>
          ))}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {vendors.map((vendor) => (
          <VendorCard
            key={vendor.id}
            vendor={vendor}
            onRefresh={fetchFeaturedVendors}
          />
        ))}
        {!loading && vendors.length === 0 && (
          <p className="col-span-3 text-center text-gray-500 py-8">
            No vendors found
          </p>
        )}
      </div>
    </Card>
  );
};

export default VendorRecommendations;
