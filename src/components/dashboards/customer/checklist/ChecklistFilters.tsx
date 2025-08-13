"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, Filter, CheckCircle, Clock } from "lucide-react";
import { ChecklistFilters as Filters } from "@/types/checklist";

interface ChecklistFiltersProps {
  filters: Filters;
  onFilterChange: (filters: Filters) => void;
}

export function ChecklistFilters({
  filters,
  onFilterChange,
}: ChecklistFiltersProps) {
  const hasFilters =
    filters.search || filters.status !== "all" || filters.category !== "all";

  const clearFilters = () => {
    onFilterChange({
      search: "",
      status: "all",
      category: "all",
      priority: "all",
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="flex flex-col md:flex-row gap-3"
    >
      <Input
        placeholder="Search tasks..."
        value={filters.search}
        onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
        className="md:w-64"
      />

      <Select
        value={filters.status}
        onValueChange={(value) =>
          onFilterChange({
            ...filters,
            status: value as "all" | "completed" | "pending",
          })
        }
      >
        <SelectTrigger className="md:w-48">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            <SelectValue placeholder="Filter by status" />
          </div>
        </SelectTrigger>
        <SelectContent className="bg-white shadow shadow-black">
          <SelectItem value="all">All Statuses</SelectItem>
          <SelectItem value="completed">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              Completed
            </div>
          </SelectItem>
          <SelectItem value="pending">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-yellow-500" />
              Pending
            </div>
          </SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={filters.category}
        onValueChange={(value) =>
          onFilterChange({
            ...filters,
            category: value as
              | "all"
              | "venue"
              | "catering"
              | "photography"
              | "attire"
              | "decor"
              | "other",
          })
        }
      >
        <SelectTrigger className="md:w-48">
          <SelectValue placeholder="Filter by category" />
        </SelectTrigger>
        <SelectContent className="bg-white shadow shadow-black">
          <SelectItem value="all">All Categories</SelectItem>
          <SelectItem value="venue">Venue</SelectItem>
          <SelectItem value="catering">Catering</SelectItem>
          <SelectItem value="photography">Photography</SelectItem>
          <SelectItem value="attire">Attire</SelectItem>
          <SelectItem value="decor">Decor</SelectItem>
          <SelectItem value="other">Other</SelectItem>
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button
          variant="ghost"
          onClick={clearFilters}
          className="flex items-center gap-2"
        >
          <X className="h-4 w-4" />
          Clear Filters
        </Button>
      )}
    </motion.div>
  );
}
