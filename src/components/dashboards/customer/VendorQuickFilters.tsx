"use client";

import { motion } from "framer-motion";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Category } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { Star } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";

export function VendorQuickFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categories = Object.values(Category);

  // State for filters
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [minRating, setMinRating] = useState<number>(0);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [location, setLocation] = useState<string>("");

  // Initialize state from URL params
  useEffect(() => {
    const categoryParam = searchParams.get("category");
    const minRatingParam = searchParams.get("minRating");
    const maxPriceParam = searchParams.get("maxPrice");
    const dateParam = searchParams.get("date");
    const locationParam = searchParams.get("location");

    if (categoryParam) {
      setSelectedCategories(categoryParam.split(","));
    }
    if (minRatingParam) {
      setMinRating(Number(minRatingParam));
    }
    if (maxPriceParam) {
      setPriceRange([0, Number(maxPriceParam)]);
    }
    if (dateParam) {
      setDate(new Date(dateParam));
    }
    if (locationParam) {
      setLocation(locationParam);
    }
  }, [searchParams]);

  const handleCategoryChange = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleApplyFilters = () => {
    const params = new URLSearchParams(searchParams.toString());

    // Update category filter
    if (selectedCategories.length > 0) {
      params.set("category", selectedCategories.join(","));
    } else {
      params.delete("category");
    }

    // Update price filter
    if (priceRange[1] < 10000) {
      params.set("maxPrice", priceRange[1].toString());
    } else {
      params.delete("maxPrice");
    }

    // Update rating filter
    if (minRating > 0) {
      params.set("minRating", minRating.toString());
    } else {
      params.delete("minRating");
    }

    // Update date filter
    if (date) {
      params.set("date", date.toISOString());
    } else {
      params.delete("date");
    }

    // Update location filter
    if (location) {
      params.set("location", location);
    } else {
      params.delete("location");
    }

    // Reset pagination when filters change
    params.delete("page");

    router.push(`/dashboard/vendors?${params.toString()}`);
  };

  const handleResetFilters = () => {
    setSelectedCategories([]);
    setPriceRange([0, 10000]);
    setMinRating(0);
    setDate(undefined);
    setLocation("");
    router.push("/dashboard/vendors");
  };

  return (
    // Make it a scrollable container
    <div className="overflow-y-auto max-h-[calc(100vh-200px)] p-4 bg-white shadow-md rounded-lg">
      <div className="space-y-6">
        <div className="flex lg:grid justify-between items-center gap-5">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h3 className="font-medium mb-3">Event Date</h3>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className="w-full justify-start text-left font-normal"
                >
                  {date ? format(date, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-auto p-0 bg-white shadow shadow-black"
                align="start"
              >
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h3 className="font-medium mb-3">Location</h3>
            <Input
              type="text"
              placeholder="City or venue"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="font-medium mb-3">Categories</h3>
          <div className="space-y-2  gap-2 grid grid-cols-2  lg:grid-cols-1">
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
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="font-medium mb-3">Price Range</h3>
          <Slider
            value={priceRange}
            onValueChange={(value: number[]) =>
              setPriceRange(value as [number, number])
            }
            min={0}
            max={100000}
            step={100}
            minStepsBetweenThumbs={1}
            className="my-4 bg-pink-400"
          />
          <div className="flex justify-between text-sm text-gray-500">
            <span>RWF{priceRange[0]}</span>
            <span>
              RWF{priceRange[1] === 10000 ? "100,000+" : priceRange[1]}
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="font-medium mb-3">Minimum Rating</h3>
          <div className="flex space-x-2">
            {[1, 2, 3, 4, 5].map((rating) => (
              <motion.div
                key={rating}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <button
                  onClick={() =>
                    setMinRating(minRating === rating ? 0 : rating)
                  }
                  className={`p-2 rounded-full ${
                    minRating >= rating ? "bg-yellow-100" : "bg-gray-100"
                  }`}
                >
                  <Star
                    className={`h-5 w-5 ${
                      minRating >= rating
                        ? "fill-yellow-500 text-yellow-500"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex space-x-2 mb-2"
        >
          <Button
            className="w-full bg-[#EED7C4] hover:bg-[#EED7C4] shadow-lg hover:shadow-xl transition-all duration-300"
            onClick={handleApplyFilters}
          >
            Apply Filters
          </Button>
          <Button
            variant="outline"
            className="w-full"
            onClick={handleResetFilters}
          >
            Reset
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
