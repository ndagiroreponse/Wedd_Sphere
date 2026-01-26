import React from "react";

interface Service {
  id: string;
  name: string;
  description?: string;
  duration: number;
  minPrice: number;
  maxPrice: number;
  isFavorite?: boolean;
  isBooked?: boolean;
  vendorId: string;
  minGuests?: number;
  maxGuests?: number;
  createdAt: Date;
  updatedAt: Date;
}

interface ServiceCardProps {
  service: Service;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ service }) => {
  return (
    <div className="p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
      <div className="flex justify-between items-start">
        <h4 className="font-bold text-sm">{service.name}</h4>
        <span className="font-semibold text-sm text-[#EED7C4]">
          From {service.minPrice.toLocaleString()} - {service.maxPrice.toLocaleString()} RWF
        </span>
      </div>
      {service.description && (
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
          {service.description}
        </p>
      )}
      <div className="flex justify-between items-center mt-2 text-xs text-gray-900 dark:text-gray-700 space-x-3">
        {service.duration && (
          <p>
            Duration:
            <span className="text-[#EED7C4] ml-0.5">
              {service.duration} {service.duration === 1 ? "hour" : "hours"}
            </span>
          </p>
        )}
        {service.minGuests && service.maxGuests && (
          <span className="font-semibold">
            Up to {service.maxGuests} guests
          </span>
        )}
      </div>
    </div>
  );
};
