"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Filter, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";

export type ServiceFilter = {
  search: string;
  status: "all" | "popular" | "standard";
  priceRange: [number, number];
  durationRange: [number, number];
};

interface ServiceSearchFilterProps {
  onFilterChange: (filters: ServiceFilter) => void;
  maxPrice: number;
  maxDuration: number;
}

export function ServiceSearchFilter({
  onFilterChange,
  maxPrice,
  maxDuration,
}: ServiceSearchFilterProps) {
  const [filters, setFilters] = useState<ServiceFilter>({
    search: "",
    status: "all",
    priceRange: [0, maxPrice],
    durationRange: [0, maxDuration],
  });

  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFilters = { ...filters, search: e.target.value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleStatusChange = (value: string) => {
    const newFilters = {
      ...filters,
      status: value as "all" | "popular" | "standard",
    };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handlePriceChange = (value: number[]) => {
    const newFilters = {
      ...filters,
      priceRange: [value[0], value[1]] as [number, number],
    };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleDurationChange = (value: number[]) => {
    const newFilters = {
      ...filters,
      durationRange: [value[0], value[1]] as [number, number],
    };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const resetFilters = () => {
    const newFilters = {
      search: "",
      status: "all",
      priceRange: [0, maxPrice],
      durationRange: [0, maxDuration],
    } as ServiceFilter;
    setFilters(newFilters);
    onFilterChange(newFilters);
    setIsFilterOpen(false);
  };

  const activeFilterCount =
    (filters.status !== "all" ? 1 : 0) +
    (filters.priceRange[0] > 0 || filters.priceRange[1] < maxPrice ? 1 : 0) +
    (filters.durationRange[0] > 0 || filters.durationRange[1] < maxDuration
      ? 1
      : 0);

  return (
    <div className="flex flex-col sm:flex-row gap-2 mb-4">
      <div className="relative flex-1">
        <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Search services..."
          value={filters.search}
          onChange={handleSearchChange}
          className="pl-8"
        />
      </div>

      <div className="flex gap-2">
        <Select value={filters.status} onValueChange={handleStatusChange}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="bg-white shadow shadow-black">
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="popular">Popular</SelectItem>
            <SelectItem value="standard">Standard</SelectItem>
          </SelectContent>
        </Select>

        <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="flex gap-1">
              <Filter className="h-4 w-4" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="ml-1 rounded-full bg-primary w-5 h-5 text-white text-xs flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 bg-white shadow shadow-black p-4">
            <div className="space-y-4">
              <h4 className="font-medium">Price Range</h4>
              <div className="px-2">
                <Slider
                  min={0}
                  max={maxPrice}
                  step={1}
                  value={[filters.priceRange[0], filters.priceRange[1]]}
                  onValueChange={handlePriceChange}
                  className="mb-1"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>${filters.priceRange[0]}</span>
                  <span>${filters.priceRange[1]}</span>
                </div>
              </div>

              <h4 className="font-medium">Duration (hours)</h4>
              <div className="px-2">
                <Slider
                  min={0}
                  max={maxDuration}
                  step={1}
                  value={[filters.durationRange[0], filters.durationRange[1]]}
                  onValueChange={handleDurationChange}
                  className="mb-1"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{filters.durationRange[0]}h</span>
                  <span>{filters.durationRange[1]}h</span>
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetFilters}
                  className="flex gap-1"
                >
                  <X className="h-4 w-4" />
                  Reset
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
