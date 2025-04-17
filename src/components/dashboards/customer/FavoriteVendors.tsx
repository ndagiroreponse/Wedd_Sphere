"use client";

import { motion } from "framer-motion";
import { CustomerVendorCard } from "@/components/customer/customer-vendor-card";
import { Vendor } from "@/types/vendor";
import { VendorWithRelations } from "@/types";

interface FavoriteVendorsProps {
  type: "vendors" | "services" | "inspiration";
}

export function FavoriteVendors({ type }: FavoriteVendorsProps) {
  // Mock data with 12 vendors
  const mockVendors: Vendor[] = [
    {
      id: "1",
      businessName: "Elegant Wedding Venues",
      name: "John's Wedding Hall",
      email: "contact@elegantvenues.com",
      phone: "555-123-4567",
      description: "Luxurious venues with stunning views for your perfect day",
      categories: ["VENUE", "CATERING"],
      city: "New York",
      state: "NY",
      pricing: [],
      gallery: ["/images/venue-1.jpeg"],
      services: [
        {
          id: "s1",
          name: "Standard Wedding Package",
          description: "Our most popular wedding package",
          price: 5000,
          duration: 8,
          vendorId: "1",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      rating: 4.8,
      reviewCount: 124,
      userId: "u1",
      createdAt: new Date(),
      updatedAt: new Date(),
      status: "active",
    },
    {
      id: "2",
      businessName: "Charming Floral Designs",
      name: "Flora & Fauna",
      email: "contact@floraldesigns.com",
      phone: "555-987-6543",
      description: "Elegant floral designs for your special day",
      categories: ["FLORAL", "DECORATION"],
      city: "San Francisco",
      state: "CA",
      pricing: [],
      gallery: ["/images/venue-2.jpeg"],
      services: [
        {
          id: "s2",
          name: "Bridal Bouquet",
          description: "Custom bridal bouquet with seasonal flowers",
          price: 150,
          duration: 2,
          vendorId: "2",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      rating: 4.9,
      reviewCount: 87,
      userId: "u2",
      createdAt: new Date(),
      updatedAt: new Date(),
      status: "active",
    },
    {
      id: "3",
      businessName: "Delicious Catering Co.",
      name: "Taste Buds Catering",
      email: "contact@tastebuds.com",
      phone: "555-876-5432",
      description: "Exquisite catering services for your special occasion",
      categories: ["CATERING", "COOKING"],
      city: "Los Angeles",
      state: "CA",
      pricing: [],
      gallery: ["/images/venue-3.jpeg"],
      services: [
        {
          id: "s3",
          name: "Gourmet Wedding Dinner",
          description: "Three-course gourmet dinner for your wedding",
          price: 75,
          duration: 4,
          vendorId: "3",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      rating: 4.7,
      reviewCount: 63,
      userId: "u3",
      createdAt: new Date(),
      updatedAt: new Date(),
      status: "active",
    },
  ];

  if (type === "vendors") {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockVendors.map((vendor, index) => (
          <motion.div
            key={vendor.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <CustomerVendorCard
              vendor={vendor as unknown as VendorWithRelations}
              isFavorite={true}
              onFavorite={() => console.log("Unfavorite", vendor.id)}
            />
          </motion.div>
        ))}
      </div>
    );
  }

  if (type === "services") {
    // Create a flattened list of services from vendors
    const allServices = mockVendors.flatMap((vendor) =>
      (vendor.services || []).map((service) => ({
        ...service,
        vendorName: vendor.businessName,
        vendorId: vendor.id,
      }))
    );

    return (
      <div className="space-y-4">
        {allServices.map((service, index) => (
          <motion.div
            key={`${service.vendorId}-${service.id}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="p-4 border rounded-lg flex justify-between items-center">
              <div>
                <h4 className="font-medium">{service.name}</h4>
                <p className="text-sm text-gray-500">{service.vendorName}</p>
              </div>
              <div className="text-right">
                <p className="font-medium">${service.price.toFixed(2)}</p>
                <button className="text-sm text-red-500">Remove</button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    );
  }

  return (
    <div className="text-center py-12">
      <p className="text-gray-500">No saved inspiration yet</p>
    </div>
  );
}
