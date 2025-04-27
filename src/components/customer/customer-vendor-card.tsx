"use client";

import { motion } from "framer-motion";
import { Star, Heart, MapPin, Calendar } from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import Image from "next/image";
import { Vendor } from "@/types/vendor";

interface VendorCardProps {
  vendor: Vendor;
  onFavorite?: (vendorId: string) => void;
  onBook?: (vendorId: string) => void;
  isFavorite?: boolean;
}

export const CustomerVendorCard = ({
  vendor,
  onFavorite,
  onBook,
  isFavorite = false,
}: VendorCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 400, damping: 10 }}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden border border-gray-200 dark:border-gray-700"
    >
      <div className="relative">
        <div className="h-48 bg-gray-200 dark:bg-gray-700 relative overflow-hidden">
          {vendor.gallery.length > 0 ? (
            <Image
              src={vendor.gallery[0]}
              alt={vendor.businessName}
              width={500}
              height={200}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              No Image
            </div>
          )}
          <button
            onClick={() => onFavorite?.(vendor.id)}
            className="absolute top-3 right-3 z-10"
          >
            <Heart
              className={`h-6 w-6 ${
                isFavorite
                  ? "fill-red-500 text-red-500"
                  : "text-white fill-white dark:text-gray-300 dark:fill-gray-800"
              }`}
            />
          </button>
        </div>
      </div>

      <div className="p-4">
        <div className="flex justify-between items-start">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            {vendor.businessName}
          </h3>
          <div className="flex items-center">
            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
            <span className="ml-1 text-sm font-medium text-gray-900 dark:text-white">
              {typeof vendor.rating === "number" && vendor.rating.toFixed(1)}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">
              ({vendor.reviewCount})
            </span>
          </div>
        </div>

        <div className="mt-2 flex items-center text-sm text-gray-500 dark:text-gray-400">
          <MapPin className="h-4 w-4 mr-1" />
          <span>
            {
              (vendor.location as unknown as { city: string; state: string })
                ?.city
            }
            ,{" "}
            {
              (vendor.location as unknown as { city: string; state: string })
                ?.state
            }
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1">
          {vendor?.categories?.slice(0, 3).map((category) => (
            <Badge key={category} variant="outline">
              {category.replace("_", " ")}
            </Badge>
          ))}
          {vendor.categories && vendor.categories.length > 3 && (
            <Badge variant="outline">+{vendor.categories.length - 3}</Badge>
          )}
        </div>

        <div className="mt-4">
          <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
            {vendor.description}
          </p>
        </div>

        <div className="mt-6 flex justify-between items-center">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Starting from
            </p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              $
              {(vendor.services && vendor.services[0]?.price.toFixed(2)) ||
                "N/A"}
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => onBook?.(vendor.id)}
            className="flex items-center"
          >
            <Calendar className="h-4 w-4 mr-2" />
            Book Now
          </Button>
        </div>
      </div>
    </motion.div>
  );
};
