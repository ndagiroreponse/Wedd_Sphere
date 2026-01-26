import { Vendor } from "@/types/vendor";
import Image from "next/image";
import BookingWidget from "@/components/booking/BookingWidget";

interface VendorProfileProps {
  vendor: Vendor;
}

export default function VendorProfile({ vendor }: VendorProfileProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <h1 className="text-3xl font-bold mb-4">{vendor.businessName}</h1>
        <p className="text-gray-600 mb-6">{vendor.description}</p>

        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Gallery</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {vendor.gallery.map((image, index) => (
              <div key={index} className="relative h-48">
                <Image
                  src={image}
                  alt={`${vendor.businessName} gallery ${index + 1}`}
                  fill
                  className="object-cover rounded-lg"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Services</h2>
          <div className="space-y-4">
            {vendor.services?.map((service) => (
              <div key={service.id} className="border p-4 rounded-lg">
                <h3 className="font-medium">{service.name}</h3>
                <p className="text-gray-600">{service.description}</p>
                <p className="text-gray-800 font-medium mt-2">
                  From ${service.minPrice} - ${service.maxPrice} -{" "}
                  {service.duration} minutes
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-1">
        <BookingWidget vendorId={vendor.id} services={vendor.services ?? []} />
      </div>
    </div>
  );
}
