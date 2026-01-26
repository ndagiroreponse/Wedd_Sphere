"use client";

import { Service } from "@/types/service";
import { Vendor } from "@/types/vendor";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle,
  Calendar,
  Clock,
  CreditCard,
  Phone,
  MapPin,
  Mail,
  Package,
  Download,
  Share2,
  Star,
  Sparkles,
  Home,
  Calendar as CalendarIcon,
  Receipt,
  Copy,
  Check,
  Heart,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { FiFacebook, FiTwitter } from "react-icons/fi";
import { bookingDataType } from "./BookingStepper";

interface OrderSummaryProps {
  bookingData: bookingDataType;
  vendor: Vendor;
  services: Service[];
  totalAmount: number;
  onNewBooking: () => void;
}

export function OrderSummary({
  bookingData,
  vendor,
  services,
  totalAmount,
  onNewBooking,
}: OrderSummaryProps) {
  const [copied, setCopied] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);

  const copyBookingId = () => {
    navigator.clipboard.writeText("BOOKING-" + Date.now());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareBooking = (platform: string) => {
    const message = `🎉 Just booked an amazing service with ${
      vendor.businessName || vendor.name
    }! Booking ID: ${"BOOKING-" + Date.now()}`;
    const url = window.location.href;

    switch (platform) {
      case "whatsapp":
        window.open(
          `https://wa.me/?text=${encodeURIComponent(message + " " + url)}`
        );
        break;
      case "twitter":
        window.open(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(
            message
          )}&url=${encodeURIComponent(url)}`
        );
        break;
      case "facebook":
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
            url
          )}`
        );
        break;
    }
    setShowShareMenu(false);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        duration: 0.6,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15,
        duration: 0.8,
      },
    },
  };

  const celebrationVariants = {
    initial: { scale: 0, rotate: -180 },
    animate: {
      scale: [0, 1.2, 1],
      rotate: [0, 360, 0],
      transition: {
        duration: 1.5,
        times: [0, 0.6, 1],
        ease: "easeInOut" as const,
      },
    },
  };

  const floatVariants = {
    float: {
      y: [-10, 10, -10],
      transition: {
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut" as const,
      },
    },
  };

  const sparkleVariants = {
    sparkle: {
      scale: [1, 1.2, 1],
      opacity: [0.5, 1, 0.5],
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut" as const,
      },
    },
  };

  return (
    <motion.div
      className="max-w-4xl mx-auto space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Celebration Header */}
      <motion.div
        className="text-center space-y-6 relative overflow-hidden"
        variants={itemVariants}
      >
        {/* Floating Sparkles */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-yellow-400 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              variants={sparkleVariants}
              animate="sparkle"
              transition={{ delay: i * 0.2 }}
            />
          ))}
        </div>

        {/* Success Icon */}
        <motion.div
          className="relative z-10"
          variants={celebrationVariants}
          initial="initial"
          animate="animate"
        >
          <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-r from-green-400 via-emerald-500 to-teal-500 text-white shadow-2xl">
            <CheckCircle className="w-16 h-16" />
          </div>

          {/* Floating Party Icons */}
          <motion.div
            className="absolute -top-4 -right-4 text-4xl"
            variants={floatVariants}
            animate="float"
          >
            🎉
          </motion.div>
          <motion.div
            className="absolute -bottom-4 -left-4 text-4xl"
            variants={floatVariants}
            animate="float"
            transition={{ delay: 0.5 }}
          >
            ✨
          </motion.div>
        </motion.div>

        {/* Success Message */}
        <motion.div
          className="space-y-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <h1 className="text-5xl font-bold bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent">
            🎊 Booking Confirmed!
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Amazing! Your booking has been successfully confirmed. Get ready for
            an incredible experience with{" "}
            <span className="font-semibold text-pink-600">
              {vendor.businessName || vendor.name}
            </span>
          </p>
        </motion.div>

        {/* Booking ID */}
        <motion.div
          className="inline-flex items-center bg-gradient-to-r from-green-100 to-emerald-100 border border-green-200 rounded-full px-6 py-3 space-x-3"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Receipt className="w-5 h-5 text-green-600" />
          <span className="font-mono text-green-800 font-semibold">
            ID: {"BOOKING-" + Date.now()}
          </span>
          <button
            onClick={copyBookingId}
            className="text-green-600 hover:text-green-800 transition-colors"
          >
            {copied ? (
              <Check className="w-4 h-4" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
        </motion.div>
      </motion.div>

      {/* Booking Details Cards */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Service Details */}
        <motion.div
          className="bg-white rounded-2xl border border-gray-200 p-6 shadow-lg hover:shadow-xl transition-shadow"
          variants={itemVariants}
        >
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-r from-[#EED7C4] to-purple-500 rounded-xl flex items-center justify-center">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">
                Service Details
              </h3>
              <p className="text-gray-600">What you&apos;ve booked</p>
            </div>
          </div>

          <div className="space-y-4">
            {services.map((service, index) => (
              <motion.div
                key={service.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-pink-400 to-purple-400 rounded-lg flex items-center justify-center text-white font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">
                      {service.name}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {service.description}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-pink-600">
                    {service.minPrice.toLocaleString()} RWF
                  </p>
                </div>
              </motion.div>
            ))}

            {/* Total */}
            <motion.div
              className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-gray-800">Total Amount</span>
              </div>
              <span className="text-2xl font-bold text-green-600">
                {totalAmount.toLocaleString()} RWF
              </span>
            </motion.div>
          </div>
        </motion.div>

        {/* Appointment Details */}
        <motion.div
          className="bg-white rounded-2xl border border-gray-200 p-6 shadow-lg hover:shadow-xl transition-shadow"
          variants={itemVariants}
        >
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">
                Appointment Details
              </h3>
              <p className="text-gray-600">When and where</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-4 p-4 bg-blue-50 rounded-xl">
              <Calendar className="w-6 h-6 text-blue-600" />
              <div>
                <p className="font-semibold text-gray-800">Date</p>
                <p className="text-blue-600">
                  {bookingData.date
                    ? new Date(bookingData.date).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })
                    : "Date not specified"}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4 p-4 bg-purple-50 rounded-xl">
              <Clock className="w-6 h-6 text-purple-600" />
              <div>
                <p className="font-semibold text-gray-800">Time</p>
                <p className="text-purple-600">
                  {bookingData.timeSlot || "Time not specified"}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-xl">
              <MapPin className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-semibold text-gray-800">Location</p>
                <p className="text-green-600">
                  {vendor.address || vendor.businessName || vendor.name}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4 p-4 bg-orange-50 rounded-xl">
              <CreditCard className="w-6 h-6 text-orange-600" />
              <div>
                <p className="font-semibold text-gray-800">Payment Method</p>
                <p className="text-orange-600">
                  {bookingData.paymentMethod || "MOMO"}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4 p-4 bg-pink-50 rounded-xl">
              <Phone className="w-6 h-6 text-pink-600" />
              <div>
                <p className="font-semibold text-gray-800">Contact Number</p>
                <p className="text-pink-600">
                  {bookingData.phoneNumber || "Not provided"}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Action Buttons */}
      <motion.div
        className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6 py-8"
        variants={itemVariants}
      >
        {/* Download Receipt */}
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white rounded-xl shadow-lg hover:shadow-xl transition-all"
            onClick={() => window.print()}
          >
            <Download className="w-5 h-5 mr-2" />
            Download Receipt
          </Button>
        </motion.div>

        {/* Share Booking */}
        <motion.div
          className="relative"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Button
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all"
            onClick={() => setShowShareMenu(!showShareMenu)}
          >
            <Share2 className="w-5 h-5 mr-2" />
            Share Experience
          </Button>

          {/* Share Menu */}
          <AnimatePresence>
            {showShareMenu && (
              <motion.div
                className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50"
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <button
                  className="w-full px-4 py-3 flex items-center space-x-3 hover:bg-green-50 transition-colors"
                  onClick={() => shareBooking("whatsapp")}
                >
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <MessageCircle className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-gray-700">WhatsApp</span>
                </button>
                <button
                  className="w-full px-4 py-3 flex items-center space-x-3 hover:bg-blue-50 transition-colors"
                  onClick={() => shareBooking("twitter")}
                >
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <FiTwitter className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-gray-700">Twitter</span>
                </button>
                <button
                  className="w-full px-4 py-3 flex items-center space-x-3 hover:bg-blue-50 transition-colors"
                  onClick={() => shareBooking("facebook")}
                >
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                    <FiFacebook className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-gray-700">Facebook</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Rate Experience */}
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all"
            onClick={() => {
              // Add rating functionality here
              alert("Rating feature coming soon!");
            }}
          >
            <Star className="w-5 h-5 mr-2" />
            Rate Experience
          </Button>
        </motion.div>
      </motion.div>

      {/* Next Steps */}
      <motion.div
        className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-8 border border-indigo-200"
        variants={itemVariants}
      >
        <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          What&apos;s Next? 🚀
        </h3>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto">
              <Mail className="w-8 h-8 text-white" />
            </div>
            <h4 className="font-semibold text-gray-800">Confirmation Email</h4>
            <p className="text-sm text-gray-600">
              You&apos;ll receive a confirmation email shortly with all the
              details.
            </p>
          </div>

          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto">
              <Phone className="w-8 h-8 text-white" />
            </div>
            <h4 className="font-semibold text-gray-800">Vendor Contact</h4>
            <p className="text-sm text-gray-600">
              The vendor will contact you to confirm the appointment details.
            </p>
          </div>

          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-gradient-to-r from-[#EED7C4] to-purple-500 rounded-full flex items-center justify-center mx-auto">
              <Heart className="w-8 h-8 text-white" />
            </div>
            <h4 className="font-semibold text-gray-800">Enjoy Your Service</h4>
            <p className="text-sm text-gray-600">
              Get ready for an amazing experience with{" "}
              {vendor.businessName || vendor.name}!
            </p>
          </div>
        </div>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6 py-8"
        variants={itemVariants}
      >
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-[#EED7C4] to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all"
            onClick={onNewBooking}
          >
            <CalendarIcon className="w-5 h-5 mr-2" />
            Book Another Service
          </Button>
        </motion.div>

        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            variant="outline"
            className="w-full sm:w-auto px-8 py-4 border-2 border-gray-300 hover:border-[#EED7C4] hover:text-pink-600 rounded-xl transition-all"
            onClick={() => (window.location.href = "/")}
          >
            <Home className="w-5 h-5 mr-2" />
            Back to Home
          </Button>
        </motion.div>
      </motion.div>

      {/* Footer Message */}
      <motion.div
        className="text-center py-6 border-t border-gray-200"
        variants={itemVariants}
      >
        <p className="text-gray-600">
          Thank you for choosing our platform! We hope you have an amazing
          experience. 💫
        </p>
        <p className="text-sm text-gray-500 mt-2">
          Need help? Contact our support team anytime.
        </p>
      </motion.div>
    </motion.div>
  );
}
