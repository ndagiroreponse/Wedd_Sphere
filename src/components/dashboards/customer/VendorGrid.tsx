"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useMemo } from "react";
import { useToast } from "@/components/toast-provider";
import { useSearchParams } from "next/navigation";
import { Vendor } from "@/types/vendor";
import { VendorCard } from "@/components/vendors/VendorCard";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function VendorGrid() {
  const [allVendors, setAllVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const itemsPerPage = 9;
  const { toast } = useToast();
  const searchParams = useSearchParams();

  // Get filters from URL
  const searchTerm = searchParams.get("search")?.toLowerCase() || "";
  const categoryFilter = useMemo(() => {
    return searchParams.get("category")?.split(",") || [];
  }, [searchParams]);
  const minRating = Number(searchParams.get("minRating")) || 0;
  const maxPrice = Number(searchParams.get("maxPrice")) || Infinity;
  const dateFilter = searchParams.get("date");
  const locationFilter = searchParams.get("location")?.toLowerCase() || "";

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/customer/vendors");
        if (!response.ok) throw new Error("Failed to fetch vendors");
        const { data } = await response.json();
        setAllVendors(data);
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
  }, [toast]);

  const filteredVendors = useMemo(() => {
    return allVendors.filter((vendor) => {
      // Search filter
      const matchesSearch =
        !searchTerm ||
        [vendor.businessName, vendor.description].some((field) =>
          field?.toLowerCase().includes(searchTerm)
        );

      // Category filter
      const matchesCategory =
        categoryFilter.length === 0 ||
        categoryFilter.some((cat: string) => vendor.interests?.includes(cat));

      // Rating filter
      const vendorRating = Number(vendor.rating) || 0;
      const matchesRating = vendorRating >= minRating;

      // Price filter
      const matchesPrice =
        !isFinite(maxPrice) ||
        vendor.services?.some((service) => service.price <= maxPrice);

      // Date availability filter (simplified)
      const matchesDate = !dateFilter || true; // In a real app, check vendor availability

      // Location filter
      const matchesLocation =
        !locationFilter ||
        vendor.location?.city?.toLowerCase().includes(locationFilter) ||
        vendor.location?.state?.toLowerCase().includes(locationFilter);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesRating &&
        matchesPrice &&
        matchesDate &&
        matchesLocation
      );
    });
  }, [
    allVendors,
    searchTerm,
    categoryFilter,
    minRating,
    maxPrice,
    dateFilter,
    locationFilter,
  ]);

  // Pagination
  const totalPages = Math.ceil(filteredVendors.length / itemsPerPage);
  const paginatedVendors = filteredVendors.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <div className="h-80 bg-gray-100 rounded-lg animate-pulse" />
          </motion.div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {paginatedVendors.map((vendor) => (
            <motion.div
              key={vendor.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              layout
            >
              <VendorCard key={vendor.id} vendor={vendor} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredVendors.length === 0 && !loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="col-span-3 text-center py-12"
        >
          <p className="text-gray-500">No vendors match your search criteria</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => {
              // Reset all filters
              window.location.href = "/dashboard/vendors";
            }}
          >
            Clear all filters
          </Button>
        </motion.div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-4">
          <Button
            variant="outline"
            size="icon"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="icon"
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
