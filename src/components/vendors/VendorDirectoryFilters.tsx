"use client";

import { Category } from "@prisma/client";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface Filters {
  category: string;
  location: string;
  service: string; // New service filter
  minPrice: number;
  maxPrice: number;
  rating: number;
}

interface VendorFiltersProps {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  maxPriceAvailable?: number;
}

export function VendorDirectoryFilters({
  filters,
  setFilters,
  maxPriceAvailable = 1000000,
}: VendorFiltersProps) {
  const categories = Object.values(Category);

  // Common wedding services that vendors offer
  const services = [
    "Photography",
    "Videography",
    "Catering",
    "Venue",
    "Planning",
    "Decoration",
    "Makeup",
    "Attire",
    "Transportation",
    "Entertainment",
    "Floral",
    "Stationery",
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full lg:w-64 space-y-6"
    >
      {/* Services Filter */}
      <div>
        <h3 className="font-bold text-[#EED7C4] mb-3">Services</h3>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:block">
          {services.map((svc) => (
            <div key={svc} className="flex items-center font-semibold">
              <input
                type="radio"
                id={`service-${svc}`}
                name="service"
                checked={filters.service === svc}
                onChange={() =>
                  setFilters((prev) => ({
                    ...prev,
                    service: prev.service === svc ? "" : svc,
                  }))
                }
                className="h-4 w-4 rounded border-gray-300 text-[#EED7C4] focus:ring-[#EED7C4]"
              />
              <label
                htmlFor={`service-${svc}`}
                className="ml-2 text-sm text-gray-700"
              >
                {svc}
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Categories Filter */}
      <div>
        <h3 className="font-bold text-[#EED7C4] mb-3">Categories</h3>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:block">
          {categories.map((category) => (
            <div key={category} className="flex items-center font-semibold">
              <input
                type="radio"
                id={`category-${category}`}
                name="category"
                value={category}
                checked={filters.category === category}
                onChange={() =>
                  setFilters((prev) => ({
                    ...prev,
                    category: prev.category === category ? "" : category,
                  }))
                }
                className="h-4 w-4 rounded border-gray-300 text-[#EED7C4] focus:ring-[#EED7C4]"
              />
              <label
                htmlFor={`category-${category}`}
                className="ml-2 text-sm text-gray-700"
              >
                {category.replace("_", " ")}
              </label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-medium mb-3">
          Price Range: RWF{filters.minPrice.toLocaleString()} - RWF
          {filters.maxPrice.toLocaleString()}
        </h3>
        <p className="text-xs text-gray-500 mb-2">
          Max available: RWF{maxPriceAvailable.toLocaleString()}
        </p>
        <Slider
          min={0}
          max={maxPriceAvailable}
          step={Math.max(1, Math.floor(maxPriceAvailable / 1000))}
          value={[
            filters.minPrice,
            Math.min(filters.maxPrice, maxPriceAvailable),
          ]}
          onValueChange={(value) =>
            setFilters((prev) => ({
              ...prev,
              minPrice: value[0],
              maxPrice: value[1],
            }))
          }
          className="bg-[#EED7C4] rounded-2xl text-green-700 fill-amber-700"
        />
      </div>

      <div>
        <h3 className="font-medium mb-3">Minimum Rating</h3>
        <div className="flex items-center space-x-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  rating: prev.rating === star ? 0 : star,
                }))
              }
              className={`text-2xl ${
                star <= filters.rating ? "text-yellow-500" : "text-gray-300"
              }`}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <Button
        onClick={() =>
          setFilters({
            category: "",
            location: "",
            service: "",
            minPrice: 0,
            maxPrice: maxPriceAvailable,
            rating: 0,
          })
        }
        variant="outline"
        className="w-full"
      >
        Reset Filters
      </Button>
    </motion.div>
  );
}
