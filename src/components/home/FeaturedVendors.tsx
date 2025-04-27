"use client";

import React, { useEffect, useState } from "react";
import { VendorCard } from "@/components/vendors/VendorCard";
import { Vendor } from "@/types/vendor";
import { apiFetch } from "@/lib/api";

export default function FeaturedVendors() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedVendors = async () => {
      setLoading(true);
      const response = await apiFetch<Vendor[]>("vendors/featured");
      if (response.success && response.data) {
        setVendors(response.data);
      }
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vendors.map((vendor) => (
          <VendorCard key={vendor.id} vendor={vendor} />
        ))}
      </div>
    </section>
  );
}
