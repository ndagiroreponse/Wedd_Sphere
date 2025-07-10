"use client";

import { Service } from "@/types/service";
import { Vendor } from "@/types/vendor";
import { motion } from "framer-motion";

interface ServiceSelectorProps {
  vendor: Vendor;
  onSelect: (service: Service) => void;
  selectedService?: Service | null;
}

export function ServiceSelector({
  vendor,
  onSelect,
  selectedService,
}: ServiceSelectorProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold">Select Service</h3>
      <div className="grid grid-cols-1 gap-4">
        {vendor.services?.map((service) => (
          <motion.div
            key={service.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(service)}
            className={
              `border rounded-lg p-4 cursor-pointer hover:bg-gray-300` +
              (selectedService?.id === service.id ? " bg-pink-300" : "")
            }
          >
            <h4 className="font-bold text-blue-700">{service.name}</h4>
            <p className="text-gray-700 text-md mt-1">{service.description}</p>
            <p className="text-pink-600 font-medium mt-2">
              RWF {service.price.toLocaleString()}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
