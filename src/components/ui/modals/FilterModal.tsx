"use client";

import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Category } from "@prisma/client";
import { useState } from "react";

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: {
    categories: Category[];
    priceRange: [number, number];
    minRating: number;
  }) => void;
  initialFilters?: {
    categories?: Category[];
    priceRange?: [number, number];
    minRating?: number;
  };
}

export function FilterModal({
  isOpen,
  onClose,
  onApply,
  initialFilters,
}: FilterModalProps) {
  const categories = Object.values(Category);
  const [selectedCategories, setSelectedCategories] = useState<Category[]>(
    initialFilters?.categories || []
  );
  const [priceRange, setPriceRange] = useState<[number, number]>(
    initialFilters?.priceRange || [0, 5000]
  );
  const [minRating, setMinRating] = useState<number>(
    initialFilters?.minRating || 0
  );

  const handleCategoryChange = (category: Category) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleApply = () => {
    onApply({
      categories: selectedCategories,
      priceRange,
      minRating,
    });
    onClose();
  };

  const handleReset = () => {
    setSelectedCategories([]);
    setPriceRange([0, 5000]);
    setMinRating(0);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Filter Options">
      <div className="space-y-6">
        <div>
          <h3 className="font-medium mb-3">Categories</h3>
          <div className="grid grid-cols-2 gap-3">
            {categories.map((category) => (
              <div key={category} className="flex items-center space-x-2">
                <Checkbox
                  id={category}
                  checked={selectedCategories.includes(category)}
                  onCheckedChange={() => handleCategoryChange(category)}
                />
                <label
                  htmlFor={category}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {category.replace("_", " ")}
                </label>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-3">Price Range</h3>
          <Slider
            value={priceRange}
            onValueChange={(value) => setPriceRange(value as [number, number])}
            min={0}
            max={10000}
            step={100}
            className="my-4"
          />
          <div className="flex justify-between text-sm text-gray-500">
            <span>${priceRange[0]}</span>
            <span>${priceRange[1]}</span>
          </div>
        </div>

        <div>
          <h3 className="font-medium mb-3">Minimum Rating</h3>
          <div className="flex items-center space-x-4">
            {[0, 3, 4, 5].map((rating) => (
              <button
                key={rating}
                onClick={() => setMinRating(rating)}
                className={`flex items-center justify-center w-12 h-12 rounded-full border ${
                  minRating === rating
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-gray-300"
                }`}
              >
                {rating === 0 ? "Any" : `${rating}+`}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={handleReset}>
            Reset Filters
          </Button>
          <Button onClick={handleApply}>Apply Filters</Button>
        </div>
      </div>
    </Modal>
  );
}
