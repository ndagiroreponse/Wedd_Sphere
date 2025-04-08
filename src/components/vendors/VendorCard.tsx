import React from "react";
import Image from "next/image";
import { Star } from "lucide-react";
import { Button } from "../ui/button";
import { Vendor } from "@/types/vendor";

const VendorCard: React.FC<{ vendor: Vendor }> = ({ vendor }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden dark:bg-gray-800">
      <div className="relative h-48 w-full">
        <Image
          src={vendor.gallery[0]}
          alt={vendor.businessName}
          fill
          className="object-cover"
        />
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {vendor.businessName}
          </h3>
          <div className="flex items-center">
            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
            <span className="ml-1 text-sm text-gray-700 dark:text-gray-300">
              {vendor.reviews ? vendor.reviews.length : 0}
            </span>
          </div>
        </div>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {vendor.category}
        </p>
        <p className="mt-2 text-sm text-gray-700 dark:text-gray-300 line-clamp-2">
          {vendor.description}
        </p>
        <div className="mt-4 flex justify-between items-center">
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {vendor.pricing[0].price}
          </span>
          <Button size="sm">View Details</Button>
        </div>
      </div>
    </div>
  );
};

export default VendorCard;
