"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Vendor } from "@/types/vendor";
import { useSession } from "next-auth/react";
import { BookingStepper } from "./BookingStepper";

const BookingComponent = () => {
  const { vendorId } = useParams();
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [loading, setLoading] = useState(true);
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status !== "loading" && status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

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
};
export default BookingComponent;
