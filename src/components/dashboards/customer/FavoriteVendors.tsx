"use client";

import { motion } from "framer-motion";
import { CustomerVendorCard } from "@/components/customer/customer-vendor-card";
import { Vendor } from "@/types/vendor";
import { useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";

interface FavoriteVendorsProps {
  type: "vendors" | "services" | "inspiration";
}

export function FavoriteVendors({ type }: FavoriteVendorsProps) {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/customer/favorites?type=${type}`);
        if (!response.ok) throw new Error("Failed to fetch favorites");
        const { data } = await response.json();
        setVendors(data);
      } catch (error) {
        toast({
          message:
            error instanceof Error ? error.message : "Failed to load favorites",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, [type, toast]);

  const handleToggleFavorite = async (
    vendorId: string,
    isCurrentlyFavorite: boolean
  ) => {
    try {
      const response = await fetch("/api/customer/favorites", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ vendorId }),
      });

      if (!response.ok) throw new Error("Failed to update favorite");

      setVendors((prev) =>
        isCurrentlyFavorite
          ? prev.filter((v) => v.id !== vendorId)
          : prev.map((v) =>
              v.id === vendorId ? { ...v, isFavorite: true } : v
            )
      );

      toast({
        message: isCurrentlyFavorite
          ? "Removed from favorites"
          : "Added to favorites",
        type: "success",
      });
    } catch (error) {
      toast({
        message:
          error instanceof Error ? error.message : "Failed to update favorite",
        type: "error",
      });
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((id) => (
          <div
            key={id}
            className="h-64 bg-gray-100 rounded-lg animate-pulse"
          ></div>
        ))}
      </div>
    );
  }
  if (type === "vendors") {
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
              vendor={vendor as unknown as Vendor}
              isFavorite={true}
              onFavorite={() => handleToggleFavorite(vendor.id, true)}
            />
          </motion.div>
        ))}
      </div>
    );
  }

  if (type === "services") {
    // Create a flattened list of services from vendors
    const allServices = vendors.flatMap((vendor) =>
      (vendor.services || []).map((service) => ({
        ...service,
        vendorName: vendor.businessName,
        vendorId: vendor.id,
      }))
    );

    return (
      <div className="space-y-4">
        {allServices.map((service, index) => (
          <motion.div
            key={`${service.vendorId}-${service.id}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="p-4 border rounded-lg flex justify-between items-center">
              <div>
                <h4 className="font-medium">{service.name}</h4>
                <p className="text-sm text-gray-500">{service.vendorName}</p>
              </div>
              <div className="text-right">
                <p className="font-medium">${service.price.toFixed(2)}</p>
                <button className="text-sm text-red-500">Remove</button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    );
  }

  return (
    <div className="text-center py-12">
      <p className="text-gray-500">No saved inspiration yet</p>
    </div>
  );
}
