"use client";

import { Service } from "@/types/service";
import { Vendor } from "@/types/vendor";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Clock,
  CreditCard,
  MapPin,
  Phone,
  Mail,
  User,
  CheckCircle,
  Star,
  Package,
  DollarSign,
  Shield,
  Info,
} from "lucide-react";

interface BookingSummaryProps {
  vendor: Vendor;
  services: Service[];
  totalPrice: number;
  date?: Date;
  timeSlot?: string;
  paymentMethod?: string;
  phoneNumber?: string;
  customerName?: string;
  specialRequests?: string;
  deposit?: number;
  discountAmount?: number;
  taxAmount?: number;
}

export function BookingSummary({
  vendor,
  services,
  totalPrice,
  date,
  timeSlot,
  paymentMethod = "Mobile Money",
  phoneNumber,
  customerName,
  specialRequests,
  deposit,
  discountAmount = 0,
  taxAmount = 0,
}: BookingSummaryProps) {
  if (!services || services.length === 0) {
    return (
      <motion.div
        className="text-center py-16"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
        <p className="text-gray-500 text-lg">No services selected</p>
        <p className="text-gray-400 text-sm mt-2">
          Please go back and select services to continue
        </p>
      </motion.div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        duration: 0.4,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 120,
        damping: 12,
        duration: 0.6,
      },
    },
  };

  const pulseVariants = {
    pulse: {
      scale: [1, 1.02, 1],
      transition: {
        duration: 2,
        repeat: Infinity,
        repeatType: "reverse" as const,
      },
    },
  };

  const shimmerVariants = {
    shimmer: {
      backgroundPosition: ["-200px 0", "200px 0"],
      transition: {
        duration: 1.5,
        repeat: Infinity,
        ease: "linear" as const,
      },
    },
  };

  // Calculate pricing breakdown
  const subtotal = services.reduce((sum, service) => sum + service.minPrice, 0);

  return (
    <motion.div
      className="space-y-8 max-w-4xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Enhanced Header with Animation */}
      <motion.div className="text-center space-y-4" variants={itemVariants}>
        <motion.div
          className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-[#EED7C4] to-purple-500 text-white mb-4"
          whileHover={{ rotate: 360 }}
          transition={{ duration: 0.8 }}
        >
          <CheckCircle className="w-10 h-10" />
        </motion.div>
        <motion.h3
          className="text-4xl font-bold bg-gradient-to-r from-[#EED7C4] via-purple-600 to-indigo-600 bg-clip-text text-transparent"
          variants={shimmerVariants}
          animate="shimmer"
          style={{
            backgroundImage:
              "linear-gradient(45deg, #ec4899, #8b5cf6, #6366f1)",
            backgroundSize: "200% 100%",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Booking Summary
        </motion.h3>
        <motion.p
          className="text-gray-600 text-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          Review your booking details before confirmation
        </motion.p>
        <motion.div
          className="w-24 h-1 bg-gradient-to-r from-[#EED7C4] to-purple-500 mx-auto rounded-full"
          initial={{ width: 0 }}
          animate={{ width: 96 }}
          transition={{ delay: 0.5, duration: 0.8 }}
        />
      </motion.div>

      {/* Main Summary Card with Enhanced Design */}
      <motion.div
        className="bg-white border-2 border-gray-100 rounded-3xl p-8 shadow-2xl backdrop-blur-sm"
        variants={itemVariants}
        whileHover={{
          y: -5,
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
        }}
        transition={{ duration: 0.3 }}
      >
        {/* Vendor Information with Professional Layout */}
        <motion.div className="mb-8" variants={itemVariants}>
          <div className="flex items-center mb-4">
            <motion.div
              className="w-12 h-12 bg-gradient-to-r from-[#EED7C4] to-purple-500 rounded-full flex items-center justify-center mr-4"
              whileHover={{ scale: 1.1, rotate: 5 }}
            >
              <MapPin className="w-6 h-6 text-white" />
            </motion.div>
            <h4 className="text-xl font-bold text-gray-800">Vendor Details</h4>
          </div>

          <motion.div
            className="bg-gradient-to-r from-pink-50 via-purple-50 to-indigo-50 rounded-2xl p-6 border border-pink-100"
            whileHover={{ scale: 1.01 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <motion.h5
                  className="text-2xl font-bold text-gray-800 mb-2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  {vendor.businessName || vendor.name}
                </motion.h5>

                {vendor.location && (
                  <motion.p
                    className="text-gray-600 mb-3 flex items-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <MapPin className="w-4 h-4 mr-2 text-[#EED7C4]" />
                    {vendor.location.address}
                  </motion.p>
                )}

                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  {vendor.phone && (
                    <motion.div
                      className="flex items-center bg-white px-3 py-1 rounded-full"
                      whileHover={{ scale: 1.05 }}
                    >
                      <Phone className="w-4 h-4 mr-2 text-green-500" />
                      {vendor.phone}
                    </motion.div>
                  )}
                  {vendor.email && (
                    <motion.div
                      className="flex items-center bg-white px-3 py-1 rounded-full"
                      whileHover={{ scale: 1.05 }}
                    >
                      <Mail className="w-4 h-4 mr-2 text-blue-500" />
                      {vendor.email}
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Vendor Rating/Badge */}
              {vendor.isPremium && (
                <motion.div
                  className="flex items-center bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full"
                  whileHover={{ scale: 1.05 }}
                >
                  <Star className="w-4 h-4 mr-1 fill-current" />
                  <span className="text-sm font-medium">Premium</span>
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>

        {/* Enhanced Services Section */}
        <motion.div className="mb-8" variants={itemVariants}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <motion.div
                className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mr-4"
                whileHover={{ scale: 1.1, rotate: -5 }}
              >
                <Package className="w-6 h-6 text-white" />
              </motion.div>
              <h4 className="text-xl font-bold text-gray-800">
                Selected Services
              </h4>
            </div>
            <motion.div
              className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full font-semibold"
              variants={pulseVariants}
              animate="pulse"
            >
              {services.length} {services.length === 1 ? "Service" : "Services"}
            </motion.div>
          </div>

          <div className="grid gap-4">
            <AnimatePresence>
              {services.map((service, index) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, x: -30, scale: 0.9 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 30, scale: 0.9 }}
                  transition={{
                    delay: index * 0.1,
                    type: "spring",
                    stiffness: 100,
                    damping: 12,
                  }}
                  className="group"
                >
                  <div className="flex items-center justify-between p-5 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200 hover:border-pink-300 transition-all duration-300 hover:shadow-lg">
                    <div className="flex items-center flex-1">
                      <motion.div
                        className="w-10 h-10 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full flex items-center justify-center mr-4 text-white font-bold"
                        whileHover={{ scale: 1.1 }}
                      >
                        {index + 1}
                      </motion.div>
                      <div className="flex-1">
                        <h6 className="font-bold text-gray-800 text-lg group-hover:text-[#EED7C4] transition-colors">
                          {service.name}
                        </h6>
                        {service.description && (
                          <p className="text-gray-600 text-sm mt-1 line-clamp-2">
                            {service.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <motion.div
                      className="text-right"
                      whileHover={{ scale: 1.05 }}
                    >
                      <div className="bg-gradient-to-r from-[#EED7C4] to-purple-500 text-white px-4 py-2 rounded-full font-bold">
                        RWF {service.minPrice.toLocaleString()}
                      </div>
                    </motion.div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Customer Information (if available) */}
        {(customerName || phoneNumber) && (
          <motion.div className="mb-8" variants={itemVariants}>
            <div className="flex items-center mb-4">
              <motion.div
                className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mr-4"
                whileHover={{ scale: 1.1, rotate: 5 }}
              >
                <User className="w-6 h-6 text-white" />
              </motion.div>
              <h4 className="text-xl font-bold text-gray-800">
                Customer Information
              </h4>
            </div>

            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {customerName && (
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Customer Name</p>
                    <p className="font-semibold text-gray-800">
                      {customerName}
                    </p>
                  </div>
                )}
                {phoneNumber && (
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Phone Number</p>
                    <p className="font-semibold text-gray-800">{phoneNumber}</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Enhanced Date & Time Section */}
        {(date || timeSlot) && (
          <motion.div className="mb-8" variants={itemVariants}>
            <div className="flex items-center mb-4">
              <motion.div
                className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center mr-4"
                whileHover={{ scale: 1.1, rotate: -5 }}
              >
                <Calendar className="w-6 h-6 text-white" />
              </motion.div>
              <h4 className="text-xl font-bold text-gray-800">
                Schedule Details
              </h4>
            </div>

            <motion.div
              className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100"
              whileHover={{ scale: 1.01 }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {date && (
                  <motion.div
                    className="flex items-center p-4 bg-white rounded-xl shadow-sm"
                    whileHover={{ scale: 1.02 }}
                  >
                    <Calendar className="w-8 h-8 mr-4 text-indigo-500" />
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Date</p>
                      <p className="font-bold text-gray-800 text-lg">
                        {date.toLocaleDateString("en-US", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </motion.div>
                )}
                {timeSlot && (
                  <motion.div
                    className="flex items-center p-4 bg-white rounded-xl shadow-sm"
                    whileHover={{ scale: 1.02 }}
                  >
                    <Clock className="w-8 h-8 mr-4 text-purple-500" />
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Time</p>
                      <p className="font-bold text-gray-800 text-lg">
                        {timeSlot}
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Enhanced Payment Method Section */}
        <motion.div className="mb-8" variants={itemVariants}>
          <div className="flex items-center mb-4">
            <motion.div
              className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full flex items-center justify-center mr-4"
              whileHover={{ scale: 1.1, rotate: 5 }}
            >
              <CreditCard className="w-6 h-6 text-white" />
            </motion.div>
            <h4 className="text-xl font-bold text-gray-800">Payment Details</h4>
          </div>

          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <motion.div
                  className="w-12 h-12 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full flex items-center justify-center mr-4"
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  <DollarSign className="w-6 h-6 text-white" />
                </motion.div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Payment Method</p>
                  <p className="font-bold text-gray-800 text-lg">
                    {paymentMethod}
                  </p>
                </div>
              </div>
              <motion.div
                className="flex items-center text-emerald-600"
                whileHover={{ scale: 1.05 }}
              >
                <Shield className="w-5 h-5 mr-2" />
                <span className="text-sm font-medium">Secure</span>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Special Requests (if any) */}
        {specialRequests && (
          <motion.div className="mb-8" variants={itemVariants}>
            <div className="flex items-center mb-4">
              <motion.div
                className="w-12 h-12 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center mr-4"
                whileHover={{ scale: 1.1, rotate: -5 }}
              >
                <Info className="w-6 h-6 text-white" />
              </motion.div>
              <h4 className="text-xl font-bold text-gray-800">
                Special Requests
              </h4>
            </div>

            <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-100">
              <p className="text-gray-700 italic">{specialRequests}</p>
            </div>
          </motion.div>
        )}

        {/* Enhanced Pricing Breakdown */}
        <motion.div
          className="border-t-2 border-gray-200 pt-8"
          variants={itemVariants}
        >
          <div className="bg-gradient-to-r from-[#EED7C4] via-purple-500 to-indigo-500 rounded-2xl p-6 text-white shadow-2xl">
            <div className="space-y-4">
              {/* Subtotal */}
              <div className="flex justify-between items-center text-pink-100">
                <span className="text-lg">Subtotal</span>
                <span className="text-lg font-semibold">
                  RWF {subtotal.toLocaleString()}
                </span>
              </div>

              {/* Discount */}
              {discountAmount > 0 && (
                <div className="flex justify-between items-center text-green-200">
                  <span className="text-lg">Discount</span>
                  <span className="text-lg font-semibold">
                    -RWF {discountAmount.toLocaleString()}
                  </span>
                </div>
              )}

              {/* Tax */}
              {taxAmount > 0 && (
                <div className="flex justify-between items-center text-pink-100">
                  <span className="text-lg">Tax</span>
                  <span className="text-lg font-semibold">
                    RWF {taxAmount.toLocaleString()}
                  </span>
                </div>
              )}

              {/* Total */}
              <div className="border-t border-pink-300 pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold">Total Amount</span>
                  <motion.span
                    className="text-3xl font-bold"
                    initial={{ scale: 1.2 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.7, type: "spring", stiffness: 200 }}
                    variants={pulseVariants}
                    whileHover="pulse"
                  >
                    RWF {totalPrice.toLocaleString()}
                  </motion.span>
                </div>
              </div>

              {/* Deposit info */}
              {deposit && (
                <div className="bg-white bg-opacity-20 rounded-lg p-4 mt-4">
                  <div className="flex justify-between items-center text-white">
                    <span className="text-sm">Deposit Required</span>
                    <span className="font-semibold">
                      RWF {deposit.toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <motion.p
              className="text-pink-100 text-sm mt-4 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              Includes all selected services and applicable fees
            </motion.p>
          </div>
        </motion.div>
      </motion.div>

      {/* Enhanced Important Information */}
      <motion.div
        className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6 shadow-lg"
        variants={itemVariants}
        whileHover={{ scale: 1.01 }}
      >
        <div className="flex items-center mb-4">
          <motion.div
            className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center mr-4"
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.5 }}
          >
            <Info className="w-5 h-5 text-white" />
          </motion.div>
          <h5 className="text-xl font-bold text-blue-800">
            Important Information
          </h5>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-700">
          <motion.div
            className="flex items-start space-x-2"
            whileHover={{ scale: 1.02 }}
          >
            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
            <span>Please arrive 15 minutes before your scheduled time</span>
          </motion.div>

          <motion.div
            className="flex items-start space-x-2"
            whileHover={{ scale: 1.02 }}
          >
            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
            <span>Cancellation policy: 24 hours notice required</span>
          </motion.div>

          <motion.div
            className="flex items-start space-x-2"
            whileHover={{ scale: 1.02 }}
          >
            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
            <span>Payment will be processed after confirmation</span>
          </motion.div>

          <motion.div
            className="flex items-start space-x-2"
            whileHover={{ scale: 1.02 }}
          >
            <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
            <span>You will receive a confirmation email with all details</span>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
