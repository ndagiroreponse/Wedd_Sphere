"use client";

import { motion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Vendor } from "@/types/vendor";

interface VendorBadgeProps {
  vendor: Vendor;
  onClick?: () => void;
}

export function VendorBadge({ vendor, onClick }: VendorBadgeProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="inline-flex items-center gap-2 cursor-pointer"
    >
      <h3 className="text-md font-bold uppercase text-pink-400">
        Assigned Vendor:
      </h3>
      <Badge variant="outline" className="flex items-center gap-2 py-1.5 px-3">
        <Avatar className="h-10 w-10 rounded-full shadow shadow-[#EED7C4]">
          <AvatarImage src={vendor.image} />
          <AvatarFallback>{vendor.businessName?.[0] || "V"}</AvatarFallback>
        </Avatar>
        <div className="grid">
          <span className="truncate max-w-[120px] text-sm">
            {vendor.businessName || vendor.name || "Vendor"}
          </span>
          <span className="truncate max-w-[120px]">{vendor.email}</span>
        </div>
      </Badge>
    </motion.div>
  );
}
