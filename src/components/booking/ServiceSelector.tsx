"use client";

import { useState } from "react";
import Image from "next/image";
import { Service } from "@/types/service";
import { Vendor } from "@/types/vendor";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Clock, Users, ArrowRight } from "lucide-react";
import { formatLongNumber } from "@/lib/format-long-number";

interface ServiceSelectorProps {
  vendor: Vendor;
  onSelect: (services: Service[]) => void;
  selectedServices?: Service[];
  maxServices?: number;
}

export function ServiceSelector({
  vendor,
  onSelect,
  selectedServices = [],
  maxServices = 30,
}: ServiceSelectorProps) {
  const [hoveredService, setHoveredService] = useState<string | null>(null);

  const isSelected = (serviceId: string) =>
    selectedServices.some((service) => service.id === serviceId);

  const handleServiceToggle = (service: Service) => {
    let newSelectedServices;

    if (isSelected(service.id)) {
      // Remove service
      newSelectedServices = selectedServices.filter((s) => s.id !== service.id);
    } else {
      // Add service (check max limit)
      if (selectedServices.length >= maxServices) {
        return; // Don't add if max reached
      }
      newSelectedServices = [...selectedServices, service];
    }

    onSelect(newSelectedServices);
  };

  const getTotalPrice = () => {
    return selectedServices.reduce(
      (total, service) => total + service.minPrice,
      0,
    );
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        duration: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 10,
      },
    },
  };

  return (
    <div className="space-y-6">
      {/* Check if vendor has services */}
      {vendor.services?.length === 0 ? (
        <motion.div className="text-center text-gray-500">
          <motion.p className="text-2xl font-bold bg-gradient-to-r from-[#EED7C4] to-purple-600 bg-clip-text text-transparent">
            This vendor has no services available.
          </motion.p>
        </motion.div>
      ) : (
        <div className="text-center space-y-2">
          <motion.h3
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold bg-gradient-to-r from-[#EED7C4] to-purple-600 bg-clip-text text-transparent"
          >
            Choose up to {maxServices} services for your event
          </motion.h3>
        </div>
      )}

      {/* Services Grid */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {vendor.services?.map((service: Service, index) => {
          const selected = isSelected(service.id);
          const disabled = !selected && selectedServices.length >= maxServices;

          return (
            <motion.div
              key={service.id}
              variants={itemVariants}
              whileHover={
                disabled
                  ? {}
                  : {
                      scale: 1.03,
                      boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
                    }
              }
              whileTap={disabled ? {} : { scale: 0.98 }}
              onHoverStart={() => setHoveredService(service.id)}
              onHoverEnd={() => setHoveredService(null)}
              onClick={() => !disabled && handleServiceToggle(service)}
              className={`
                relative border-2 rounded-2xl p-6 cursor-pointer transition-all duration-300
                backdrop-blur-sm overflow-hidden group
                ${
                  selected
                    ? "border-[#EED7C4] bg-gradient-to-br from-pink-50 to-purple-50 shadow-lg"
                    : disabled
                      ? "border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed"
                      : "border-gray-200 bg-white hover:border-pink-300 hover:bg-gradient-to-br hover:from-pink-25 hover:to-purple-25"
                }
              `}
            >
              {/* Selection Indicator */}
              <AnimatePresence>
                {selected && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    className="absolute top-4 right-4 w-8 h-8 bg-[#EED7C4] rounded-full flex items-center justify-center text-white"
                  >
                    <Check size={16} />
                  </motion.div>
                )}
              </AnimatePresence>

              {service?.images && service.images.length > 0 && (
                <Image
                  src={service.images[0] || ""}
                  alt={vendor.businessName || vendor.name || "Vendor"}
                  className="w-full h-40 object-cover rounded-lg mb-4"
                  width={400}
                  height={200}
                />
              )}
              {/* Service Badge */}
              <div className="flex items-center justify-between mb-3">
                {service.isPopular && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center space-x-2"
                  >
                    <div className="w-2 h-2 bg-[#EED7C4] rounded-full"></div>
                    <span className="text-xs font-medium text-[#EED7C4] uppercase tracking-wide">
                      Popular
                    </span>
                  </motion.div>
                )}

                {/* Price Badge */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 + 0.1 }}
                  className="grid grid-cols-2 md:grid-cols-1 gap-2"
                >
                  <div className="bg-gradient-to-r from-[#EED7C4] to-purple-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                    <span className="text-red-900">From</span> RWF{" "}
                    {formatLongNumber(service.minPrice)}{" "}
                  </div>
                  <div className="bg-gradient-to-r from-purple-600 to-[#EED7C4]  text-white px-3 py-1 rounded-full text-sm font-semibold">
                    <span className="text-red-900">To</span> RWF{" "}
                    {formatLongNumber(service.maxPrice)}
                  </div>
                </motion.div>
              </div>

              {/* Service Info */}
              <div className="space-y-3">
                <motion.h4
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 + 0.2 }}
                  className="text-xl font-bold text-gray-800 group-hover:text-[#EED7C4] transition-colors"
                >
                  {service.name}
                </motion.h4>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 + 0.3 }}
                  className="text-gray-600 text-sm leading-relaxed"
                >
                  {service.description}
                </motion.p>

                {/* Service Details */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 + 0.4 }}
                  className="flex justify-between items-center space-x-4 text-xs text-[#EED7C4] gap-2"
                >
                  <div className="flex items-center space-x-1">
                    <Clock size={12} />
                    <span>{`Duration ${service.duration} ${
                      service.duration === 1 ? "hour" : "hours"
                    }`}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Users size={12} />
                    <span>{`Min ${service.minGuests}, Max ${service.maxGuests}`}</span>
                  </div>
                </motion.div>
              </div>

              {/* Hover Effect Background */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-[#EED7C4]/5 to-purple-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ zIndex: -1 }}
              />

              {/* Animated Arrow */}
              <AnimatePresence>
                {hoveredService === service.id && !disabled && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="absolute bottom-4 right-4 text-[#EED7C4]"
                  >
                    <ArrowRight size={20} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Selection Summary */}
      <AnimatePresence>
        {selectedServices.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200 rounded-2xl p-6 mt-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-gray-800 mb-1">
                  Selected Services ({selectedServices.length}/{maxServices})
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedServices.map((service) => (
                    <motion.span
                      key={service.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-white text-[#EED7C4] px-3 py-1 rounded-full text-sm font-medium border border-pink-200"
                    >
                      {service.name}
                    </motion.span>
                  ))}
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Total Price</p>
                <motion.p
                  key={getTotalPrice()}
                  initial={{ scale: 1.2, color: "#ec4899" }}
                  animate={{ scale: 1, color: "#1f2937" }}
                  className="text-2xl font-bold text-gray-800"
                >
                  RWF {getTotalPrice().toLocaleString()}
                </motion.p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Max Services Warning */}
      <AnimatePresence>
        {selectedServices.length >= maxServices && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-center"
          >
            <p className="text-amber-800 text-sm">
              You&#39;ve reached the maximum number of services ({maxServices}).
              Remove a service to select a different one.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
