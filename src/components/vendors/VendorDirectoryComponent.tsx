"use client";

import { useEffect, useState } from "react";
import { VendorCard } from "@/components/vendors/VendorCard";
import { VendorDirectoryFilters } from "@/components/vendors/VendorDirectoryFilters";
import { Vendor } from "@/types/vendor";
import { motion } from "framer-motion";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";

const VendorDirectoryComponent = () => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: "",
    location: "",
    minPrice: 0,
    maxPrice: 1500000000,
    rating: 0,
  });

  useEffect(() => {
    const fetchVendors = async () => {
      setLoading(true);
      try {
        const query = new URLSearchParams();
        if (filters.category) query.append("category", filters.category);
        if (filters.location) query.append("location", filters.location);
        query.append("minPrice", filters.minPrice.toString());
        query.append("maxPrice", filters.maxPrice.toString());
        query.append("minRating", filters.rating.toString());

        const response = await fetch(`/api/vendors?${query.toString()}`);
        if (!response.ok) throw new Error("Failed to fetch vendors");
        const data = await response.json();
        setVendors(data);
      } catch (error) {
        console.error("Error fetching vendors:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVendors();
  }, [filters]);

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-900">Wedding Vendors</h1>
        <p className="text-gray-600 mt-2">
          Find the perfect vendors for your special day
        </p>
      </motion.div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters sidebar with independent scrolling */}
        <div className="lg:w-80 lg:flex-shrink-0">
          <div className="lg:sticky lg:top-8 lg:h-[calc(100vh-4rem)] lg:overflow-y-auto">
            <VendorDirectoryFilters filters={filters} setFilters={setFilters} />
          </div>
        </div>

        {/* Main content area */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <LoadingSkeleton key={i} className="h-80" />
              ))}
            </div>
          ) : vendors.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {vendors.map((vendor) => (
                <VendorCard
                  key={vendor.id}
                  vendor={vendor}
                  showServices={true}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <h3 className="text-xl font-medium text-gray-900">
                No vendors found
              </h3>
              <p className="text-gray-500 mt-2">
                Try adjusting your search filters
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VendorDirectoryComponent;
