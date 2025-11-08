"use client";

import React, { useEffect, useState } from "react";
import { VendorCard } from "@/components/vendors/VendorCard";
import { Vendor } from "@/types/vendor";

export default function FeaturedVendors() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedVendors = async () => {
      setLoading(true);
      const response = await fetch("/api/vendors/featured");
      if (!response.ok) throw new Error("Failed to fetch vendors");
      const { data } = await response.json();

      setVendors(Array.isArray(data) ? data : []);
      setLoading(false);
    };

    fetchFeaturedVendors();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <section className="py-12">
      <h2 className="text-3xl font-bold text-center mb-8">Featured Vendors</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-10 lg:px-20">
        {vendors.map((vendor) => (
          <VendorCard key={vendor.id} vendor={vendor} />
        ))}
      </div>
    </section>
  );
}
