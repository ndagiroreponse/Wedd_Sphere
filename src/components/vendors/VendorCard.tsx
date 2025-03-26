import Image from "next/image";
import Link from "next/link";
import { Vendor } from "@/types/vendor";
import { StarIcon } from "@heroicons/react/24/solid";

interface VendorCardProps {
  vendor: Vendor;
}

export default function VendorCard({ vendor }: VendorCardProps) {
  const averageRating =
    vendor.reviews.length > 0
      ? vendor.reviews.reduce((acc, review) => acc + review.rating, 0) /
        vendor.reviews.length
      : 0;

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden transition-transform duration-300 hover:shadow-lg hover:-translate-y-1">
      <div className="relative h-48 w-full">
        <Image
          src={vendor.gallery[0] || "/images/placeholder.jpg"}
          alt={vendor.businessName}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          priority={false}
        />
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start">
          <h3 className="text-lg font-semibold text-gray-800">
            {vendor.businessName}
          </h3>
          <div className="flex items-center">
            <StarIcon className="h-5 w-5 text-yellow-400" />
            <span className="ml-1 text-gray-700">
              {averageRating.toFixed(1)}
            </span>
          </div>
        </div>
        <p className="text-sm text-gray-500 mt-1">{vendor.category}</p>
        <p className="text-gray-600 mt-2 line-clamp-2">{vendor.description}</p>
        <div className="mt-4 flex justify-between items-center">
          <span className="text-sm font-medium text-gray-900">
            From ${vendor.pricing[0]?.price.toFixed(2)}
          </span>
          <Link
            href={`/vendors/${vendor.id}`}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            View details
          </Link>
        </div>
      </div>
    </div>
  );
}
