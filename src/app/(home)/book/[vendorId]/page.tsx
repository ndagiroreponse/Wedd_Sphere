"use client";

import { BookingStepper } from "@/components/booking/BookingStepper";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Vendor } from "@/types/vendor";

export default function BookingPage() {
  const { vendorId } = useParams();
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVendor = async () => {
      try {
        const response = await fetch(`/api/vendors/${vendorId}`);
        if (!response.ok) throw new Error("Failed to fetch vendor");
        const data = await response.json();
        setVendor(data.data);
      } catch (error) {
        console.error("Error fetching vendor:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVendor();
  }, [vendorId]);

  if (loading) return <div>Loading...</div>;
  if (!vendor) return <div>Vendor not found</div>;

  return (
    <div className="container mx-auto px-4 mt-32">
      <BookingStepper vendor={vendor} />
    </div>
  );
}
