"use client";

import { Service } from "@/types/service";
import { Vendor } from "@/types/vendor";

interface BookingSummaryProps {
  vendor: Vendor;
  service: Service | null;
}

export function BookingSummary({ vendor, service }: BookingSummaryProps) {
  if (!service) return null;

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold">Booking Summary</h3>

      <div className="border rounded-lg p-4">
        <h4 className="font-medium">Vendor</h4>
        <p className="text-gray-600">{vendor.businessName || vendor.name}</p>

        <h4 className="font-medium mt-4">Service</h4>
        <p className="text-gray-600">{service.name}</p>
        <p className="text-pink-600 font-medium mt-1">
          RWF {service.price.toLocaleString()}
        </p>

        <h4 className="font-medium mt-4">Payment Method</h4>
        <p className="text-gray-600">Mobile Money</p>

        <div className="mt-6 pt-4 border-t">
          <p className="flex justify-between font-medium">
            <span>Total</span>
            <span>RWF {service.price.toLocaleString()}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
