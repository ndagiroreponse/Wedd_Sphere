"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FavoriteVendors } from "@/components/dashboards/customer/FavoriteVendors";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  Heart,
  Star,
  Filter,
  Grid,
  List,
  Search,
  SortAsc,
  SortDesc,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 15,
    },
  },
};

const headerVariants = {
  hidden: { opacity: 0, y: -20 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 120,
      damping: 20,
    },
  },
};

const tabVariants = {
  hidden: { opacity: 0, x: -20 },
  show: {
    opacity: 1,
    x: 0,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 15,
    },
  },
};

interface FavoritesStats {
  vendors: number;
  services: number;
  inspiration: number;
}

const CustomerFavoritesCompnonent = () => {
  const [activeTab, setActiveTab] = useState("vendors");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [filterBy, setFilterBy] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const tabsData = [
    {
      value: "vendors",
      label: "Vendors",
      icon: <Heart className="w-4 h-4" />,
      gradient: "from-[#EED7C4] to-rose-500",
    },
    {
      value: "services",
      label: "Services",
      icon: <Star className="w-4 h-4" />,
      gradient: "from-purple-500 to-indigo-500",
    },
    {
      value: "inspiration",
      label: "Inspiration",
      icon: <Filter className="w-4 h-4" />,
      gradient: "from-amber-500 to-orange-500",
    },
  ];

  const sortOptions = [
    { value: "recent", label: "Recently Added" },
    { value: "name", label: "Name" },
    { value: "rating", label: "Rating" },
    { value: "price", label: "Price" },
    { value: "popularity", label: "Popularity" },
  ];

  const filterOptions = [
    { value: "all", label: "All Categories" },
    { value: "venue", label: "Venues" },
    { value: "photographer", label: "Photographers" },
    { value: "caterer", label: "Caterers" },
    { value: "florist", label: "Florists" },
    { value: "music", label: "Music & DJ" },
    { value: "beauty", label: "Beauty & Hair" },
  ];

  const fetchFavoritesStats = async (): Promise<FavoritesStats> => {
    const response = await fetch("/api/customer/favorites/stats");
    if (!response.ok) {
      throw new Error("Failed to fetch favorites stats");
    }
    const data = await response.json();
    return data.data;
  };

  const { data: stats, isLoading: statsLoading } = useQuery<FavoritesStats>({
    queryKey: ["favoritesStats"],
    queryFn: fetchFavoritesStats,
  });

  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={containerVariants}
      className="space-y-8 p-6"
    >
      {/* Animated Header */}
      <motion.div variants={headerVariants} className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-[#EED7C4]/10 via-purple-500/10 to-amber-500/10 rounded-3xl blur-xl" />
        <div className="relative backdrop-blur-sm bg-white/80 dark:bg-gray-900/80 rounded-3xl p-8 border border-white/20 shadow-2xl">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <h1 className="text-4xl font-bold bg-gradient-to-r from-[#EED7C4] via-purple-600 to-amber-600 bg-clip-text text-transparent">
              Your Favorites Collection
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-3 text-lg">
              Curated vendors, services, and inspiration for your perfect
              wedding
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div
            className="flex gap-6 mt-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="text-center">
              <div className="text-2xl font-bold text-[#EED7C4]">
                {statsLoading ? (
                  <Skeleton className="h-8 w-8 mx-auto" />
                ) : (
                  stats?.vendors ?? 0
                )}
              </div>
              <div className="text-sm text-gray-500">Vendors</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {statsLoading ? (
                  <Skeleton className="h-8 w-8 mx-auto" />
                ) : (
                  stats?.services ?? 0
                )}
              </div>
              <div className="text-sm text-gray-500">Services</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-600">
                {statsLoading ? (
                  <Skeleton className="h-8 w-8 mx-auto" />
                ) : (
                  stats?.inspiration ?? 0
                )}
              </div>
              <div className="text-sm text-gray-500">Ideas</div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Enhanced Controls */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search your favorites..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-gray-200/50 focus:border-pink-300 transition-all duration-300"
            />
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:flex items-center gap-3">
            {/* Filter */}
            <Select value={filterBy} onValueChange={setFilterBy}>
              <SelectTrigger className="w-40 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm">
                <SelectValue placeholder="Filter by" />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-gray-800 shadow shadow-[#EED7C4]">
                {filterOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-gray-800 shadow shadow-[#EED7C4]">
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Sort Order */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm"
            >
              {sortOrder === "asc" ? (
                <SortAsc className="w-4 h-4" />
              ) : (
                <SortDesc className="w-4 h-4" />
              )}
            </Button>

            {/* View Mode */}
            <div className="flex rounded-lg overflow-hidden border border-gray-200/50">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className="rounded-none"
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="rounded-none"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Active Filters */}
        <AnimatePresence>
          {(searchQuery || filterBy !== "all") && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-wrap gap-2"
            >
              {searchQuery && (
                <Badge
                  variant="secondary"
                  className="bg-pink-100 text-[#EED7C4]"
                >
                  Search: {searchQuery}
                  <button
                    onClick={() => setSearchQuery("")}
                    className="ml-2 hover:text-pink-900"
                  >
                    ×
                  </button>
                </Badge>
              )}
              {filterBy !== "all" && (
                <Badge
                  variant="secondary"
                  className="bg-purple-100 text-purple-700"
                >
                  Filter:{" "}
                  {filterOptions.find((f) => f.value === filterBy)?.label}
                  <button
                    onClick={() => setFilterBy("all")}
                    className="ml-2 hover:text-purple-900"
                  >
                    ×
                  </button>
                </Badge>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Enhanced Tabs */}
      <motion.div variants={tabVariants}>
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-3 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-gray-200/50 shadow-lg rounded-2xl p-1">
            {tabsData.map((tab, index) => (
              <TabsTrigger
                key={tab.value || index}
                value={tab.value}
                className={`
                  relative flex items-center gap-2 transition-all duration-300 rounded-xl
                  data-[state=active]:bg-gradient-to-r data-[state=active]:${tab.gradient}
                  data-[state=active]:text-white data-[state=active]:shadow-lg
                  data-[state=active]:scale-105 hover:scale-102
                `}
              >
                <motion.div
                  initial={{ rotate: 0 }}
                  animate={{ rotate: activeTab === tab.value ? 360 : 0 }}
                  transition={{ duration: 0.5 }}
                >
                  {tab.icon}
                </motion.div>
                {tab.label}
                {activeTab === tab.value && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-gradient-to-r from-white/20 to-white/10 rounded-xl"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <TabsContent value="vendors" className="mt-6">
                <FavoriteVendors
                  type="vendors"
                  searchQuery={searchQuery}
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  filterBy={filterBy}
                  viewMode={viewMode}
                />
              </TabsContent>
              <TabsContent value="services" className="mt-6">
                <FavoriteVendors
                  type="services"
                  searchQuery={searchQuery}
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  filterBy={filterBy}
                  viewMode={viewMode}
                />
              </TabsContent>
              <TabsContent value="inspiration" className="mt-6">
                <FavoriteVendors
                  type="inspiration"
                  searchQuery={searchQuery}
                  sortBy={sortBy}
                  sortOrder={sortOrder}
                  filterBy={filterBy}
                  viewMode={viewMode}
                />
              </TabsContent>
            </motion.div>
          </AnimatePresence>
        </Tabs>
      </motion.div>
    </motion.div>
  );
};

function FavoriteSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="space-y-4">
          <Skeleton className="h-48 w-full rounded-lg" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

export { CustomerFavoritesCompnonent as default, CustomerFavoritesCompnonent };

export { FavoriteSkeleton };
