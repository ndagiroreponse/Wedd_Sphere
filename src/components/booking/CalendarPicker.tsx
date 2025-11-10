"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Clock,
  CalendarDays,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { TimeSlots } from "./TimeSlots";
import { Calendar as CalendarComponent } from "../ui/calendar";
import { useToast } from "@/components/toast-provider";

interface CalendarPickerProps {
  vendorId: string;
  onSelect: (date: Date, timeSlot: string) => void;
  error?: string;
  initialDate?: Date | null;
  initialTimeSlot?: string;
}

export function CalendarPicker({
  vendorId,
  onSelect,
  error,
  initialDate = null,
  initialTimeSlot = "",
}: CalendarPickerProps) {
  const [date, setDate] = useState<Date | undefined>(initialDate || undefined);
  const [selectedTimeSlot, setSelectedTimeSlot] =
    useState<string>(initialTimeSlot);
  const [dateError, setDateError] = useState<string>("");

  const toast = useToast();

  // Get today's date at midnight for comparison
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Initialize state with stored values when component mounts
  useEffect(() => {
    if (initialDate) {
      setDate(initialDate);
    }
    if (initialTimeSlot) {
      setSelectedTimeSlot(initialTimeSlot);
    }
  }, [initialDate, initialTimeSlot]);

  const formatSelectedDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const isDateDisabled = (date: Date) => {
    const dateToCheck = new Date(date);
    dateToCheck.setHours(0, 0, 0, 0);
    return dateToCheck < today;
  };

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      const selectedDateMidnight = new Date(selectedDate);
      selectedDateMidnight.setHours(0, 0, 0, 0);

      if (selectedDateMidnight < today) {
        setDateError("Please select a future date");
        toast.toast({
          message: "Please select a future date!",
          type: "error",
        });
        return;
      }

      // It's to check date next to today and if its not today we can select it.
      const nextDay = new Date(today);
      nextDay.setDate(today.getDate() + 1);
      if (selectedDateMidnight < nextDay) {
        setDateError("Please select a future date from tomorrow onwards");
        toast.toast({
          message: "Please select a future date from tomorrow onwards!",
          type: "error",
        });
        return;
      }

      setDateError("");
      setDate(selectedDate);
      setSelectedTimeSlot("");
      onSelect(selectedDate, "");
    }
  };

  const handleTimeSlotSelect = (timeSlot: string) => {
    setSelectedTimeSlot(timeSlot);

    if (date) {
      onSelect(date, timeSlot);
    }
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

  const pulseVariants = {
    initial: { scale: 1 },
    pulse: {
      scale: [1, 1.05, 1],
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut" as const,
      },
    },
  };

  const errorVariants = {
    initial: { opacity: 0, y: -10, scale: 0.95 },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 200,
        damping: 15,
      },
    },
    exit: {
      opacity: 0,
      y: -10,
      scale: 0.95,
      transition: {
        duration: 0.2,
      },
    },
  };

  return (
    <motion.div
      className="space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Animated Error Display */}
      <AnimatePresence>
        {(error || dateError) && (
          <motion.div
            variants={errorVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="bg-red-50 border border-red-200 rounded-xl p-4"
          >
            <div className="flex items-center space-x-3">
              <motion.div
                animate={{
                  rotate: [0, 5, -5, 0],
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  duration: 0.5,
                  repeat: 2,
                  repeatDelay: 0.5,
                }}
                className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white flex-shrink-0"
              >
                <AlertCircle className="w-4 h-4" />
              </motion.div>
              <div>
                <h4 className="font-semibold text-red-800">
                  Date Selection Error
                </h4>
                <p className="text-red-600 text-sm">{error || dateError}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Calendar Container */}
      <motion.div
        className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
        variants={itemVariants}
        whileHover={{
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.1)",
          y: -2,
        }}
        transition={{ duration: 0.3 }}
      >
        {/* Calendar Header */}
        <div className="bg-gradient-to-r from-blue-500 to-yellow-500 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
              >
                <Sparkles className="w-6 h-6" />
              </motion.div>
              <div>
                {/* Header Section */}
                <motion.div
                  className="text-center space-y-3"
                  variants={itemVariants}
                >
                  <div className="flex items-center justify-center space-x-2">
                    <motion.div
                      variants={pulseVariants}
                      initial="initial"
                      animate="pulse"
                    >
                      <CalendarDays className="w-8 h-8 text-[#EED7C4]" />
                    </motion.div>
                    <h3 className="text-2xl font-bold bg-gradient-to-r from-[#EED7C4] to-purple-600 bg-clip-text text-transparent">
                      Select your preferred date and time slot for the service
                    </h3>
                  </div>
                  <p className="text-sm text-blue-100">
                    Only future dates are available for booking
                  </p>
                </motion.div>
              </div>
            </div>
          </div>
        </div>

        {/* Calendar Body */}
        <div className="p-6">
          <motion.div layout className="flex justify-center">
            <CalendarComponent
              mode="single"
              selected={date}
              onSelect={handleDateSelect}
              disabled={isDateDisabled}
              className="rounded-md border"
              classNames={{
                // Force selected date styling with multiple selectors and better centering
                day_selected:
                  "!bg-[#EED7C4] !text-white " +
                  "shadow-lg font-semibold " +
                  "relative z-10 !important !rounded-full " +
                  "flex items-center justify-center " +
                  "text-center leading-none " +
                  "pl-0.5",

                // Target the day button with selected state and improved centering
                day:
                  "h-9 w-9 p-0 font-normal " +
                  "[&[aria-selected='true']]:!bg-[#EED7C4] [&[aria-selected='true']]:!text-white [&[aria-selected='true']]:!font-semibold " +
                  "[&[aria-selected='true']]:!shadow-lg [&[aria-selected='true']]:!rounded-full " +
                  "[&[aria-selected='true']]:flex [&[aria-selected='true']]:items-center [&[aria-selected='true']]:justify-center " +
                  "[&[aria-selected='true']]:text-center [&[aria-selected='true']]:leading-none [&[aria-selected='true']]:pl-0.5",

                // Enhanced today styling (but different from selected) with centering
                day_today:
                  "bg-blue-100 text-blue-900 ring-1 ring-blue-200 font-semibold rounded-full " +
                  "[&[aria-selected='true']]:!bg-[#EED7C4] [&[aria-selected='true']]:!text-white [&[aria-selected='true']]:!ring-0 " +
                  "[&[aria-selected='true']]:flex [&[aria-selected='true']]:items-center [&[aria-selected='true']]:justify-center",

                // Disabled past dates styling
                day_disabled:
                  "text-gray-300 opacity-50 cursor-not-allowed " +
                  "hover:!bg-transparent hover:!text-gray-300",
              }}
              modifiers={{
                selected: date,
                disabled: isDateDisabled,
              }}
              modifiersStyles={{
                selected: {
                  backgroundColor: "#ec4899",
                  color: "white",
                  fontWeight: "600",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  lineHeight: "1",
                  paddingLeft: "0.125rem",
                },
                disabled: {
                  color: "#d1d5db",
                  opacity: 0.5,
                  cursor: "not-allowed",
                },
              }}
            />
          </motion.div>
        </div>
      </motion.div>

      {/* Selected Date Confirmation */}
      <AnimatePresence>
        {date && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white"
                >
                  <Calendar className="w-5 h-5" />
                </motion.div>
                <div>
                  <h4 className="font-semibold text-green-800">
                    Date Selected
                  </h4>
                  <p className="text-green-600 text-sm">
                    {formatSelectedDate(date)}
                  </p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setDate(undefined);
                  setSelectedTimeSlot("");
                  setDateError("");
                }}
                className="text-green-600 hover:text-green-800 text-sm font-medium underline"
              >
                Change Date
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Time Slots Section */}
      <AnimatePresence>
        {date && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-4"
          >
            {/* Time Slots Header */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-3"
            >
              <div className="flex items-center space-x-2">
                <Clock className="w-6 h-6 text-purple-600" />
                <h4 className="text-xl font-semibold text-gray-800">
                  Available Time Slots
                </h4>
              </div>
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-2 h-2 bg-purple-600 rounded-full"
              />
            </motion.div>

            {/* Time Slots Component */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
            >
              <TimeSlots
                vendorId={vendorId}
                date={date}
                selectedTimeSlot={selectedTimeSlot}
                onSelect={handleTimeSlotSelect}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Booking Progress */}
      <AnimatePresence>
        {date && selectedTimeSlot && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-6"
          >
            <div className="flex items-center justify-center space-x-3 text-purple-600">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Sparkles className="w-5 h-5" />
              </motion.div>
              <p className="font-semibold">
                Perfect! You&apos;ve selected {formatSelectedDate(date)} at{" "}
                {selectedTimeSlot}
              </p>
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Sparkles className="w-5 h-5" />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
