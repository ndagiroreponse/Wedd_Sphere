"use client";

import { Button } from "@/components/ui/button";
import { Filter, ListChecks } from "lucide-react";
import { VendorGrid } from "./VendorGrid";
import { SearchInput } from "@/components/ui/search-input";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { VendorQuickFilters } from "./VendorQuickFilters";
import { UserChecklist } from "./UserChecklist";

export function VendorSearchComponent() {
  const searchParams = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);

  const searchQuery = searchParams.get("search") || "";

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent"
        >
          Find Wedding Vendors
        </motion.h1>
        <div className="flex items-center space-x-2">
          <SearchInput
            placeholder="Search vendors..."
            className="max-w-xs"
            defaultValue={searchQuery}
          />
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="transition-all duration-300 hover:shadow-lg"
          >
            <Filter className="mr-2 h-4 w-4" />
            {showFilters ? "Hide Filters" : "Filters"}
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowChecklist(!showChecklist)}
            className="transition-all duration-300 hover:shadow-lg"
          >
            <ListChecks className="mr-2 h-4 w-4" />
            My Checklist
          </Button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="relative flex flex-col lg:flex-row gap-8">
        {/* Filters Sidebar - Animated */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, x: -300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -300 }}
              transition={{ type: "spring", damping: 20 }}
              className="lg:absolute lg:left-0 lg:top-0 lg:w-64 bg-white dark:bg-gray-900 lg:shadow-xl lg:rounded-lg lg:p-4 lg:z-10 lg:h-fit lg:border"
            >
              {/* Quick Filters - Horizontal Scrollable */}
              <VendorQuickFilters />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Vendor Grid */}
        <div className={`flex-1 ${showFilters ? "lg:ml-72" : ""}`}>
          <VendorGrid />
        </div>

        {/* Checklist Sidebar - Animated */}
        <AnimatePresence>
          {showChecklist && (
            <motion.div
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              transition={{ type: "spring", damping: 20 }}
              className="lg:absolute lg:right-0 lg:top-0 lg:w-80 bg-white dark:bg-gray-900 lg:shadow-xl lg:rounded-lg lg:p-4 lg:z-10 lg:h-fit lg:border my-4"
            >
              <UserChecklist onClose={() => setShowChecklist(false)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
