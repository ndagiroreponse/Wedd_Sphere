"use client";

import { motion } from "framer-motion";
import { VendorWithRelations } from "@/types";
import { CustomerVendorCard } from "@/components/customer/customer-vendor-card";

export function VendorGrid() {
  // Mock data - replace with real data fetching
  const mockVendors: VendorWithRelations[] = [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {mockVendors.map((vendor, index) => (
        <motion.div
          key={vendor.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <CustomerVendorCard
            vendor={vendor}
            isFavorite={false}
            onFavorite={() => console.log("Favorite")}
            onBook={() => console.log("Book")}
          />
        </motion.div>
      ))}
    </div>
  );
}
