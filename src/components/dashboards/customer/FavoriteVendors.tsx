"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Star,
  MapPin,
  MessageCircle,
  Calendar,
  Eye,
  Share2,
  ExternalLink,
  Award,
  TrendingUp,
  Camera,
  Palette,
  Music,
  Utensils,
  Building,
  Car,
  Gift,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import Image from "next/image";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface Vendor {
  id: string;
  name: string;
  businessName?: string;
  email: string;
  image?: string;
  logo?: string;
  coverImage?: string;
  description?: string;
  categories: string[];
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  isPremium: boolean;
  isFeatured: boolean;
  isSubscribed: boolean;
  location?: {
    city: string;
    state: string;
    address: string;
  };
  socialLinks?: Array<{
    platform: string;
    url: string;
  }>;
  reviews?: Array<{
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
  }>;
  services?: Array<{
    id: string;
    name: string;
    price: number;
    category: string;
  }>;
  pricing?: Array<{
    name: string;
    price: number;
    features: string[];
  }>;
}

interface LinkData {
  platform: string;
  url: string;
}

interface ReviewData {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ServiceData {
  id: string;
  name: string;
  price: number;
  category: string;
}

interface PricingData {
  name: string;
  price: number;
  features?: string[];
}

interface FavoriteVendorsProps {
  type: "vendors" | "services" | "inspiration";
  searchQuery?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  filterBy?: string;
  viewMode?: "grid" | "list";
}

type CategoryIconsType =
  | typeof Building
  | typeof Camera
  | typeof Utensils
  | typeof Palette
  | typeof Music
  | typeof Car
  | typeof Gift;

const categoryIcons: Record<string, CategoryIconsType> = {
  VENUE: Building,
  PHOTOGRAPHER: Camera,
  CATERER: Utensils,
  FLORIST: Palette,
  MUSIC: Music,
  TRANSPORTATION: Car,
  FAVORS: Gift,
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 50, scale: 0.95 },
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
  hover: {
    y: -8,
    scale: 1.02,
    transition: {
      type: "spring" as const,
      stiffness: 300,
      damping: 20,
    },
  },
};

const listCardVariants = {
  hidden: { opacity: 0, x: -50 },
  show: {
    opacity: 1,
    x: 0,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 15,
    },
  },
  hover: {
    x: 8,
    transition: {
      type: "spring" as const,
      stiffness: 300,
      damping: 20,
    },
  },
};

export function FavoriteVendors({
  type,
  searchQuery = "",
  sortBy = "recent",
  sortOrder = "desc",
  filterBy = "all",
  viewMode = "grid",
}: FavoriteVendorsProps) {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [filteredVendors, setFilteredVendors] = useState<Vendor[]>([]);
  const { data: session } = useSession();

  const fetchVendors = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/customer/favorites?type=${type}`);

      if (!response.ok) {
        throw new Error("Failed to fetch favorites");
      }

      const data = await response.json();
      if (data.success) {
        const formattedVendors = data.data.map((vendor: Vendor) => ({
          id: vendor.id,
          name: vendor.name,
          businessName: vendor.businessName,
          email: vendor.email,
          image: vendor.image || vendor.logo,
          logo: vendor.logo,
          coverImage: vendor.coverImage,
          description: vendor.description,
          categories: vendor.categories || [],
          rating: vendor.rating || 0,
          reviewCount: vendor.reviewCount || 0,
          isVerified: vendor.isVerified || false,
          isPremium: vendor.isPremium || false,
          isFeatured: vendor.isFeatured || false,
          isSubscribed: vendor.isSubscribed || false,
          location: vendor.location
            ? {
                city: vendor.location.city,
                state: vendor.location.state,
                address: vendor.location.address,
              }
            : undefined,
          socialLinks: vendor.socialLinks?.map((link: LinkData) => ({
            platform: link.platform,
            url: link.url,
          })),
          reviews: vendor.reviews?.map((review: ReviewData) => ({
            id: review.id,
            rating: review.rating,
            comment: review.comment,
            createdAt: review.createdAt,
          })),
          services: vendor.services?.map((service: ServiceData) => ({
            id: service.id,
            name: service.name,
            price: service.price,
            category: service.category,
          })),
          pricing: vendor.pricing?.map((price: PricingData) => ({
            name: price.name,
            price: price.price,
            features: price.features || [],
          })),
        }));
        setVendors(formattedVendors);
      }
    } catch (error) {
      console.error("Error fetching vendors:", error);
      toast.error("Failed to load favorites");
    } finally {
      setLoading(false);
    }
  }, [type]);

  useEffect(() => {
    if (session) {
      fetchVendors();
    }
  }, [session, fetchVendors]);

  // Filter and sort vendors
  useEffect(() => {
    let filtered = [...vendors];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (vendor) =>
          vendor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          vendor.businessName
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          vendor.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply category filter
    if (filterBy !== "all") {
      filtered = filtered.filter((vendor) =>
        vendor.categories.some(
          (cat) => cat.toLowerCase() === filterBy.toLowerCase()
        )
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "rating":
          comparison = (a.rating || 0) - (b.rating || 0);
          break;
        case "reviewCount":
          comparison = (a.reviewCount || 0) - (b.reviewCount || 0);
          break;
        case "recent":
        default:
          comparison = 0;
      }

      return sortOrder === "asc" ? comparison : -comparison;
    });

    setFilteredVendors(filtered);
  }, [vendors, searchQuery, sortBy, sortOrder, filterBy]);

  const handleToggleFavorite = async (vendorId: string) => {
    try {
      const response = await fetch("/api/customer/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorId,
          action: vendors.find((v) => v.id === vendorId)?.isSubscribed
            ? "remove"
            : "add",
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update favorite");
      }

      const data = await response.json();
      if (data.success) {
        setVendors((prev) =>
          prev.map((vendor) =>
            vendor.id === vendorId
              ? { ...vendor, isSubscribed: !vendor.isSubscribed }
              : vendor
          )
        );
        toast.success(data.message || "Favorite updated successfully!");
      }
    } catch (error) {
      console.error("Error updating favorite:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to update favorite"
      );
    }
  };

  const handleShare = (vendor: Vendor) => {
    if (navigator.share) {
      navigator.share({
        title: vendor.businessName || vendor.name,
        text: vendor.description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="bg-gray-200 rounded-2xl h-64 mb-4"></div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const renderGridView = () => (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      <AnimatePresence>
        {filteredVendors.map((vendor) => (
          <motion.div
            key={vendor.id}
            variants={cardVariants}
            whileHover="hover"
            layout
          >
            <Card className="overflow-hidden bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
              {/* Cover Image */}
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={
                    vendor.coverImage ||
                    "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=400&h=200&fit=crop"
                  }
                  alt={vendor.businessName || ""}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                  width={400}
                  height={200}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

                {/* Badges */}
                <div className="absolute top-4 left-4 flex gap-2">
                  {vendor.isPremium && (
                    <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-0">
                      <Award className="w-3 h-3 mr-1" />
                      Premium
                    </Badge>
                  )}
                  {vendor.isFeatured && (
                    <Badge className="bg-gradient-to-r from-[#EED7C4] to-purple-500 text-white border-0">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      Featured
                    </Badge>
                  )}
                </div>

                {/* Actions */}
                <div className="absolute top-4 right-4 flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white border-0"
                    onClick={() => handleShare(vendor)}
                  >
                    <Share2 className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className={`backdrop-blur-sm border-0 ${
                      vendor.isSubscribed
                        ? "bg-red-500/80 hover:bg-red-600/80 text-white"
                        : "bg-white/20 hover:bg-white/30 text-white"
                    }`}
                    onClick={() => handleToggleFavorite(vendor.id)}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        vendor.isSubscribed ? "fill-current" : ""
                      }`}
                    />
                  </Button>
                </div>

                {/* Category Icon */}
                <div className="absolute bottom-4 left-4">
                  {vendor.categories.map((category) => {
                    const IconComponent = categoryIcons[category];
                    return IconComponent ? (
                      <div
                        key={category}
                        className="bg-white/20 backdrop-blur-sm rounded-full p-2"
                      >
                        <IconComponent className="w-5 h-5 text-white" />
                      </div>
                    ) : null;
                  })}
                </div>
              </div>

              <CardContent className="p-6">
                {/* Vendor Info */}
                <div className="flex items-start gap-4 mb-4">
                  <Avatar className="w-12 h-12 ring-2 ring-white shadow-lg">
                    <AvatarImage src={vendor.image} alt={vendor.name} />
                    <AvatarFallback>{vendor.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg text-gray-900 dark:text-white truncate">
                      {vendor.businessName || vendor.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                      {vendor.name}
                    </p>
                  </div>
                  {vendor.isVerified && (
                    <div className="text-blue-500">
                      <Award className="w-5 h-5" />
                    </div>
                  )}
                </div>

                {/* Description */}
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                  {vendor.description}
                </p>

                {/* Rating & Reviews */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">{vendor.rating}</span>
                  </div>
                  <span className="text-sm text-gray-500">
                    ({vendor.reviewCount} reviews)
                  </span>
                </div>

                {/* Location */}
                {vendor.location && (
                  <div className="flex items-center gap-2 mb-4 text-sm text-gray-600 dark:text-gray-400">
                    <MapPin className="w-4 h-4" />
                    <span>
                      {vendor.location.city}, {vendor.location.state}
                    </span>
                  </div>
                )}

                {/* Categories */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {vendor.categories.map((category) => (
                    <Badge
                      key={category}
                      variant="secondary"
                      className="text-xs"
                    >
                      {category.toLowerCase().replace("_", " ")}
                    </Badge>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1 bg-gradient-to-r from-[#EED7C4] to-purple-500 hover:from-[#EED7C4] hover:to-purple-600"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Message
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1">
                    <Calendar className="w-4 h-4 mr-2" />
                    Book
                  </Button>
                  <Button size="sm" variant="outline">
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );

  const renderListView = () => (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-4"
    >
      <AnimatePresence>
        {filteredVendors.map((vendor) => (
          <motion.div
            key={vendor.id}
            variants={listCardVariants}
            whileHover="hover"
            layout
          >
            <Card className="overflow-hidden bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-start gap-6">
                  {/* Cover Image */}
                  <div className="relative w-32 h-24 rounded-lg overflow-hidden flex-shrink-0">
                    <Image
                      src={
                        vendor.coverImage ||
                        "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=200&h=150&fit=crop"
                      }
                      alt={vendor.businessName || vendor.name || ""}
                      className="w-full h-full object-cover"
                      width={200}
                      height={150}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

                    {/* Category Icon */}
                    <div className="absolute bottom-2 left-2">
                      {vendor.categories.map((category) => {
                        const IconComponent = categoryIcons[category];
                        return IconComponent ? (
                          <div
                            key={category}
                            className="bg-white/20 backdrop-blur-sm rounded-full p-1"
                          >
                            <IconComponent className="w-3 h-3 text-white" />
                          </div>
                        ) : null;
                      })}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={vendor.image} alt={vendor.name} />
                          <AvatarFallback>
                            {vendor.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold text-lg text-gray-900 dark:text-white">
                            {vendor.businessName || vendor.name}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {vendor.name}
                          </p>
                        </div>
                      </div>

                      {/* Badges & Actions */}
                      <div className="flex items-center gap-2">
                        {vendor.isPremium && (
                          <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-0">
                            <Award className="w-3 h-3 mr-1" />
                            Premium
                          </Badge>
                        )}
                        {vendor.isVerified && (
                          <div className="text-blue-500">
                            <Award className="w-4 h-4" />
                          </div>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          className={`${
                            vendor.isSubscribed
                              ? "text-red-500 hover:text-red-700"
                              : "text-gray-500 hover:text-gray-700"
                          }`}
                          onClick={() => handleToggleFavorite(vendor.id)}
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              vendor.isSubscribed ? "fill-current" : ""
                            }`}
                          />
                        </Button>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                      {vendor.description}
                    </p>

                    {/* Details Row */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm">
                        {/* Rating */}
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{vendor.rating}</span>
                          <span className="text-gray-500">
                            ({vendor.reviewCount})
                          </span>
                        </div>

                        {/* Location */}
                        {vendor.location && (
                          <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                            <MapPin className="w-4 h-4" />
                            <span>
                              {vendor.location.city}, {vendor.location.state}
                            </span>
                          </div>
                        )}

                        {/* Categories */}
                        <div className="flex gap-1">
                          {vendor.categories.slice(0, 2).map((category) => (
                            <Badge
                              key={category}
                              variant="secondary"
                              className="text-xs"
                            >
                              {category.toLowerCase().replace("_", " ")}
                            </Badge>
                          ))}
                          {vendor.categories.length > 2 && (
                            <Badge variant="secondary" className="text-xs">
                              +{vendor.categories.length - 2}
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                        <Button
                          size="sm"
                          className="bg-gradient-to-r from-[#EED7C4] to-purple-500 hover:from-[#EED7C4] hover:to-purple-600"
                        >
                          <MessageCircle className="w-4 h-4 mr-1" />
                          Contact
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      {/* Results Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
            {type === "vendors"
              ? "Favorite Vendors"
              : type === "services"
              ? "Favorite Services"
              : "Inspiration Board"}
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            {filteredVendors.length}{" "}
            {filteredVendors.length === 1 ? "result" : "results"} found
          </p>
        </div>

        {/* Quick Stats */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1 text-green-600">
            <TrendingUp className="w-4 h-4" />
            <span>
              {filteredVendors.filter((v) => v.isFeatured).length} Featured
            </span>
          </div>
          <div className="flex items-center gap-1 text-blue-600">
            <Award className="w-4 h-4" />
            <span>
              {filteredVendors.filter((v) => v.isVerified).length} Verified
            </span>
          </div>
        </div>
      </motion.div>

      {/* Empty State */}
      {filteredVendors.length === 0 && !loading && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16"
        >
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-pink-100 to-purple-100 rounded-full flex items-center justify-center">
            <Heart className="w-12 h-12 text-[#EED7C4]" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            No favorites yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
            Start building your dream wedding team by favoriting vendors and
            services you love.
          </p>
          <Link href="/vendors">
            <Button className="bg-gradient-to-r from-[#EED7C4] to-purple-500 hover:from-[#EED7C4] hover:to-purple-600">
              <ExternalLink className="w-4 h-4 mr-2" />
              Browse Vendors
            </Button>
          </Link>
        </motion.div>
      )}

      {/* Results */}
      {filteredVendors.length > 0 && (
        <>{viewMode === "grid" ? renderGridView() : renderListView()}</>
      )}
    </div>
  );
}
