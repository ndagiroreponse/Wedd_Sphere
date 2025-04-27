"use client";

import { motion } from "framer-motion";
import { CustomerVendorCard } from "@/components/customer/customer-vendor-card";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";
import { useSearchParams } from "next/navigation";
import { Vendor } from "@/types/vendor";

export function VendorGrid() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const searchParams = useSearchParams();

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        setLoading(true);

        // Get filters from URL
        const category = searchParams.get("category");
        const minRating = searchParams.get("minRating");
        const maxPrice = searchParams.get("maxPrice");
        const search = searchParams.get("search");

        // Build query string
        const params = new URLSearchParams();
        if (category) params.append("category", category);
        if (minRating) params.append("minRating", minRating);
        if (maxPrice) params.append("maxPrice", maxPrice);
        if (search) params.append("search", search);

        const response = await fetch(
          `/api/customer/vendors?${params.toString()}`
        );
        if (!response.ok) throw new Error("Failed to fetch vendors");
        const { data } = await response.json();
        setVendors(data);
      } catch (error) {
        toast({
          message:
            error instanceof Error ? error.message : "Failed to load vendors",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchVendors();
  }, [searchParams, toast]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((id) => (
          <div
            key={id}
            className="h-80 bg-gray-100 rounded-lg animate-pulse"
          ></div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {vendors.map((vendor, index) => (
        <motion.div
          key={vendor.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <CustomerVendorCard
            vendor={vendor}
            isFavorite={vendor.isFavorite || false}
            onFavorite={() => console.log("Favorite")} // Implement favorite logic
            onBook={() => console.log("Book")} // Implement booking logic
          />
        </motion.div>
      ))}
      {vendors.length === 0 && (
        <div className="col-span-3 text-center py-12">
          <p className="text-gray-500">No vendors match your search criteria</p>
        </div>
      )}
    </div>
  );
}
