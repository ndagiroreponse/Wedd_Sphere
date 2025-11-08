"use client";

import { Category } from "@prisma/client";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface Filters {
  category: string;
  location: string;
  minPrice: number;
  maxPrice: number;
  rating: number;
}

interface VendorFiltersProps {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
}

export function VendorDirectoryFilters({
  filters,
  setFilters,
}: VendorFiltersProps) {
  const categories = Object.values(Category);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full lg:w-64 space-y-6"
    >
      <div>
        <h3 className="font-bold  text-[#EED7C4] mb-3">Categories</h3>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:block">
          {categories.map((category) => (
            <div key={category} className="flex items-center font-semibold">
              <input
                type="radio"
                id={category}
                name="category"
                checked={filters.category === category}
                onChange={() =>
                  setFilters((prev) => ({
                    ...prev,
                    category: prev.category === category ? "" : category,
                  }))
                }
                className="h-4 w-4 rounded border-gray-300 text-[#EED7C4] focus:ring-[#EED7C4]"
              />
              <label htmlFor={category} className="ml-2 text-sm text-gray-700">
                {category.replace("_", " ")}
              </label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-medium mb-3">
          Price Range: RWF{filters.minPrice} - RWF{filters.maxPrice}
        </h3>
        <Slider
          min={0}
          max={5000}
          step={100}
          value={[filters.minPrice, filters.maxPrice]}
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
            minPrice: 0,
            maxPrice: 5000,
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
