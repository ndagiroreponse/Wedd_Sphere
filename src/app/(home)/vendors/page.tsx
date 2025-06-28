"use client";

import { Input } from "@/components/ui/input";
import { VendorCard } from "@/components/vendors/VendorCard";
import { Vendor } from "@/types/vendor";
import { useState } from "react";

const categories = [
  "All",
  "Photography",
  "Venues",
  "Catering",
  "Florists",
  "Music",
  "Planners",
];

const vendors: Vendor[] = [
  {
    id: "1",
    businessName: "Elegant Wedding Venues",
    name: "Elegant Wedding Venues",
    email: "contact@elegantvenues.com",
    interests: [
      "Photography",
      "Venues",
      "Catering",
      "Florists",
      "Music",
      "Planners",
      "Decorations",
    ],
    status: "active",
    category: "VENUE",
    description: "Luxurious venues with stunning views for your perfect day",
    services: [],
    gallery: ["/images/venue-1.jpeg"],
    pricing: [
      {
        id: "1",
        serviceId: "1",
        price: 5000,
        description: "Basic package",
      },
    ],
    reviews: [
      {
        id: "1",
        vendorId: "1",
        rating: 4.6,
        comment: "Great venue!",
        userId: "10",
        createdAt: new Date(),
      },
      {
        id: "2",
        userId: "4",
        vendorId: "1",
        rating: 4.7,
        comment: "Great venue!",
        createdAt: new Date(),
      },
      {
        id: "3",
        vendorId: "1",
        rating: 4.2,
        comment: "Great venue!",
        userId: "2",
        createdAt: new Date(),
      },
    ],
    rating: 4.5,
    reviewCount: 3,
    createdAt: new Date(),
    updatedAt: new Date(),
    userId: "2",
  },
  {
    id: "2",
    businessName: "Elegant Wedding Venues",
    name: "Elegant Wedding Venues",
    email: "contact@elegantvenues.com",
    interests: [
      "Photography",
      "Venues",
      "Catering",
      "Florists",
      "Music",
      "Planners",
      "Decorations",
    ],
    status: "active",
    category: "VENUE",
    description: "Luxurious venues with stunning views for your perfect day",
    services: [],
    gallery: ["/images/venue-2.jpeg"],
    pricing: [
      {
        id: "2",
        serviceId: "2",
        price: 5000,
        description: "Basic package",
      },
    ],
    reviews: [
      {
        id: "4",
        vendorId: "2",
        rating: 4.6,
        comment: "Great venue!",
        userId: "10",
        createdAt: new Date(),
      },
      {
        id: "5",
        userId: "4",
        vendorId: "2",
        rating: 4.7,
        comment: "Great venue!",
        createdAt: new Date(),
      },
      {
        id: "6",
        vendorId: "2",
        rating: 4.2,
        comment: "Great venue!",
        userId: "2",
        createdAt: new Date(),
      },
    ],
    rating: 3.5,
    reviewCount: 43,
    createdAt: new Date(),
    updatedAt: new Date(),
    userId: "2",
  },
  {
    id: "3",
    businessName: "Elegant Wedding Venues",
    name: "Elegant Wedding Venues",
    email: "contact@elegantvenues.com",
    interests: [
      "Photography",
      "Venues",
      "Catering",
      "Florists",
      "Music",
      "Planners",
      "Decorations",
    ],
    status: "active",
    category: "VENUE",
    description: "Luxurious venues with stunning views for your perfect day",
    services: [],
    gallery: ["/images/venue-3.jpeg"],
    pricing: [
      {
        id: "3",
        serviceId: "3",
        price: 5000,
        description: "Basic package",
      },
    ],
    reviews: [
      {
        id: "7",
        vendorId: "3",
        rating: 4.6,
        comment: "Great venue!",
        userId: "10",
        createdAt: new Date(),
      },
      {
        id: "8",
        userId: "4",
        vendorId: "3",
        rating: 4.7,
        comment: "Great venue!",
        createdAt: new Date(),
      },
      {
        id: "9",
        vendorId: "3",
        rating: 4.2,
        comment: "Great venue!",
        userId: "2",
        createdAt: new Date(),
      },
    ],
    rating: 3.5,
    reviewCount: 43,
    createdAt: new Date(),
    updatedAt: new Date(),
    userId: "2",
  },
  {
    id: "6",
    businessName: "Elegant Wedding Venues",
    name: "Elegant Wedding Venues",
    email: "contact@elegantvenues.com",
    interests: [
      "Photography",
      "Venues",
      "Catering",
      "Florists",
      "Music",
      "Planners",
      "Decorations",
    ],
    status: "active",
    category: "VENUE",
    description: "Luxurious venues with stunning views for your perfect day",
    services: [],
    gallery: ["/images/venue-2.jpeg"],
    pricing: [
      {
        id: "2",
        serviceId: "2",
        price: 5000,
        description: "Basic package",
      },
    ],
    reviews: [
      {
        id: "10",
        vendorId: "6",
        rating: 4.6,
        comment: "Great venue!",
        userId: "10",
        createdAt: new Date(),
      },
      {
        id: "11",
        userId: "4",
        vendorId: "6",
        rating: 4.7,
        comment: "Great venue!",
        createdAt: new Date(),
      },
      {
        id: "12",
        vendorId: "6",
        rating: 4.2,
        comment: "Great venue!",
        userId: "2",
        createdAt: new Date(),
      },
    ],
    rating: 3.9,
    reviewCount: 43,
    createdAt: new Date(),
    updatedAt: new Date(),
    userId: "2",
  },
];

export default function VendorDiscovery() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredVendors = vendors.filter((vendor) => {
    const matchesCategory =
      selectedCategory === "All" || vendor.category === selectedCategory;
    const matchesSearch = vendor.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 px-2">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-bold">Find Wedding Vendors</h1>
        <div className="relative w-full md:w-64">
          <Input
            type="text"
            placeholder="Search vendors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <svg
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M14 14L10 10M6 11C3.23858 11 1 8.76142 1 6C1 3.23858 3.23858 1 6 1C8.76142 1 11 3.23858 11 6C11 8.76142 8.76142 11 6 11Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <div className="flex overflow-x-auto pb-2 space-x-2">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-full whitespace-nowrap ${
              selectedCategory === category
                ? "bg-blue-600 text-white"
                : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {filteredVendors.map((vendor) => (
          <VendorCard key={vendor.id} vendor={vendor} />
        ))}
      </div>

      {filteredVendors.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">
            No vendors found matching your criteria
          </p>
        </div>
      )}
    </div>
  );
}
