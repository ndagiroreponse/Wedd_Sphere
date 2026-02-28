"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarPicker } from "./CalendarPicker";
import { ServiceSelector } from "./ServiceSelector";
import { BookingSummary } from "./BookingSummary";
import { OrderSummary } from "./OrderSummary";
import { Vendor } from "@/types/vendor";
import { Service } from "@/types/service";
import { AlertCircle, Sparkles, ArrowRight } from "lucide-react";
import { useToast } from "../toast-provider";

export interface bookingDataType {
  vendorId: string;
  customerId?: string;
  date: string;
  startTime: string;
  endTime: string;
  guests?: number;
  amount: number;
  notes: string;
}
const bookingSchema = z.object({
  serviceIds: z.array(z.string()).min(1, "At least one service is required"),
  date: z.date().refine((date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(date);
    selectedDate.setHours(0, 0, 0, 0);
    return selectedDate >= today;
  }, "Please select a future date"),
  timeSlot: z.string().min(1, "Time slot is required"),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

export function BookingStepper({ vendor }: { vendor: Vendor }) {
  const [step, setStep] = useState(1);
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [stepErrors, setStepErrors] = useState<Record<number, string>>({});

  // Add state to store selected date and time
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingSuccessData, setBookingSuccessData] = useState<bookingDataType>(
    {
      vendorId: "",
      date: "",
      startTime: "",
      endTime: "",
      amount: 0,
      notes: "",
    },
  );

  const toast = useToast();

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      serviceIds: [],
      date: new Date(),
      timeSlot: "",
    },
  });

  const totalAmount = selectedServices.reduce(
    (total, service) => total + service.minPrice,
    0,
  );

  const handleFormSubmit = async (data: BookingFormValues) => {
    setIsSubmitting(true);
    try {
      // Use first service ID (booking API accepts single serviceId)
      const serviceId = selectedServices[0]?.id;

      console.log("Selected serviceId:", serviceId);

      if (!serviceId) {
        throw new Error("At least one service must be selected");
      }

      // Prepare booking payload for bookings API
      const bookingData: bookingDataType = {
        vendorId: vendor.id,
        customerId: undefined,
        date: data.date.toISOString(),
        startTime: data.timeSlot,
        endTime: data.timeSlot,
        guests: undefined,
        amount: totalAmount,
        notes: "",
      };

      console.log("Selected bookingData:", bookingData);

      // Validate steps 1 & 2
      const isStep1Valid = validateStep(1);
      const isStep2Valid = validateStep(2);
      if (!isStep1Valid || !isStep2Valid) {
        if (!isStep1Valid) setStep(1);
        else if (!isStep2Valid) setStep(2);
        setIsSubmitting(false);
        return;
      }

      // POST booking with correct schema
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorId: vendor.id,
          serviceId: serviceId,
          date: data.date,
          startTime: data.timeSlot,
          endTime: data.timeSlot,
          amount: totalAmount,
        }),
      });

      console.log("Received response:", response);

      const result = await response.json();

      console.log("Received result:", result);

      if (!response.ok) {
        throw new Error(result.message || "Booking failed");
      }

      setBookingSuccess(true);
      setBookingSuccessData(bookingData);
      toast.toast({
        message: "Booking submitted successfully",
        type: "success",
      });
      setStep(4);
    } catch (error) {
      console.error("Booking submission failed:", error);
      if (error instanceof Error) {
        toast.toast({ message: error.message, type: "error" });
      }
      setStepErrors({
        [step]:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleServiceSelect = (services: Service[]) => {
    setSelectedServices(services);
    form.setValue(
      "serviceIds",
      services.map((s) => s.id),
    );
    // Clear service error when services are selected
    if (services.length > 0) {
      setStepErrors((prev) => ({ ...prev, 1: "" }));
      form.clearErrors("serviceIds");
    }
  };

  const handleDateTimeSelect = (date: Date, timeSlot: string) => {
    setSelectedDate(date);
    setSelectedTimeSlot(timeSlot);
    form.setValue("date", date);
    form.setValue("timeSlot", timeSlot);
    // Clear date/time errors when both are selected
    if (date && timeSlot) {
      setStepErrors((prev) => ({ ...prev, 2: "" }));
      form.clearErrors(["date", "timeSlot"]);
    }
  };

  const validateStep = (currentStep: number): boolean => {
    let isValid = true;
    const errors = { ...stepErrors };

    switch (currentStep) {
      case 1:
        if (selectedServices.length === 0) {
          errors[1] = "Please select at least one service before proceeding";
          form.setError("serviceIds", {
            message: "At least one service is required",
          });
          isValid = false;
        } else {
          errors[1] = "";
        }
        break;

      case 2:
        const currentDate = form.getValues("date");
        const currentTimeSlot = form.getValues("timeSlot");

        if (!currentDate || !currentTimeSlot) {
          errors[2] =
            "Please select both a date and time slot before proceeding";
          if (!currentDate) {
            form.setError("date", { message: "Date is required" });
          }
          if (!currentTimeSlot) {
            form.setError("timeSlot", { message: "Time slot is required" });
          }
          isValid = false;
        } else {
          // Check if date is in the future
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const selectedDate = new Date(currentDate);
          selectedDate.setHours(0, 0, 0, 0);

          if (selectedDate < today) {
            errors[2] = "Please select a future date";
            form.setError("date", { message: "Please select a future date" });
            isValid = false;
          } else {
            errors[2] = "";
          }
        }
        break;

      case 3:
        // no validation for summary step
        errors[3] = "";
        break;
    }

    setStepErrors(errors);
    return isValid;
  };

  const canProceedToNextStep = () => {
    switch (step) {
      case 1:
        return selectedServices.length > 0 && !stepErrors[1];
      case 2:
        return (
          form.getValues("date") &&
          form.getValues("timeSlot") !== "" &&
          !stepErrors[2]
        );
      case 3:
        // summary step, always allow
        return true;
      default:
        return true;
    }
  };

  const handleNextStep = () => {
    if (validateStep(step)) {
      setStep(step + 1);
    }
  };

  const handleBackStep = () => {
    setStep(step - 1);
    // Clear current step error when going back
    setStepErrors((prev) => ({ ...prev, [step]: "" }));
  };

  const handleConfirmBooking = () => {
    const formData = {
      serviceIds: selectedServices.map((s) => s.id),
      date: form.getValues("date"),
      timeSlot: form.getValues("timeSlot"),
    };
    handleFormSubmit(formData as BookingFormValues);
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

  // If booking is successful, show step 5
  if (bookingSuccess) {
    return (
      <div className="max-w-4xl mx-auto">
        <OrderSummary
          bookingData={bookingSuccessData}
          vendor={vendor}
          services={selectedServices}
          totalAmount={totalAmount}
          onNewBooking={() => {
            setBookingSuccess(false);
            setStep(1);
            setSelectedServices([]);
            setSelectedDate(null);
            setSelectedTimeSlot("");
            form.reset();
          }}
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Enhanced Progress Indicator */}
      <div className="flex items-center justify-between mb-12">
        {[
          { number: 1, label: "Services", icon: "🎨" },
          { number: 2, label: "Schedule", icon: "📅" },
          { number: 3, label: "Summary", icon: "📋" },
          { number: 4, label: "Complete", icon: "✅" },
        ].map((stepInfo, index) => (
          <div
            key={stepInfo.number}
            className="flex flex-col items-center relative"
          >
            {/* Connection Line */}
            {index < 3 && (
              <div className="absolute left-1/2 top-5 w-full h-0.5 bg-gray-200 z-0">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#EED7C4] to-purple-500"
                  initial={{ width: "0%" }}
                  animate={{
                    width: step > stepInfo.number ? "100%" : "0%",
                  }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                />
              </div>
            )}

            {/* Step Circle */}
            <motion.div
              className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold transition-all duration-300 ${
                step >= stepInfo.number
                  ? "bg-gradient-to-r from-[#EED7C4] to-purple-500 text-white shadow-lg"
                  : "bg-white border-2 border-gray-200 text-gray-400"
              }`}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              {step > stepInfo.number ? "✓" : stepInfo.icon}
            </motion.div>

            {/* Step Label */}
            <motion.span
              className={`text-sm mt-3 font-medium transition-colors ${
                step >= stepInfo.number ? "text-[#EED7C4]" : "text-gray-500"
              }`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              {stepInfo.label}
            </motion.span>
          </div>
        ))}
      </div>

      {/* Step Error Display */}
      <AnimatePresence>
        {stepErrors[step] && (
          <motion.div
            variants={errorVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4"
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
                  Step {step} Error
                </h4>
                <p className="text-red-600 text-sm">{stepErrors[step]}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Form {...form}>
        <div className="space-y-8">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: step > 1 ? 50 : -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: step > 1 ? -50 : 50 }}
            transition={{
              type: "spring",
              stiffness: 100,
              damping: 20,
              duration: 0.6,
            }}
            className="min-h-[400px]"
          >
            {step === 1 && (
              <ServiceSelector
                vendor={vendor}
                onSelect={handleServiceSelect}
                selectedServices={selectedServices}
                maxServices={10}
              />
            )}
            {step === 2 && (
              <CalendarPicker
                vendorId={vendor.id}
                onSelect={handleDateTimeSelect}
                error={stepErrors[2]}
                // Pass stored values to maintain state
                initialDate={selectedDate}
                initialTimeSlot={selectedTimeSlot}
              />
            )}
            {step === 3 && (
              <BookingSummary
                vendor={vendor}
                services={selectedServices}
                totalPrice={totalAmount}
                date={form.getValues("date")}
                timeSlot={selectedTimeSlot}
              />
            )}
          </motion.div>

          {/* Enhanced Navigation */}
          <div className="flex justify-between items-center py-8 border-t border-gray-200">
            <div className="flex items-center space-x-4">
              {step > 1 && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    type="button"
                    variant="outline"
                    className="px-8 py-3 border-2 border-gray-300 hover:border-[#EED7C4] hover:text-[#EED7C4] hover:bg-white/50 transition-all duration-300"
                    onClick={handleBackStep}
                  >
                    ← Back
                  </Button>
                </motion.div>
              )}
            </div>

            {/* Step Info */}
            <div className="text-center">
              <p className="text-sm text-gray-500">Step {step} of 4</p>
              {step >= 2 && totalAmount > 0 && (
                <p className="text-lg font-semibold text-[#EED7C4]">
                  Total: {totalAmount.toLocaleString()} RWF
                </p>
              )}
            </div>

            {/* Next/Confirm Button */}
            <div className="flex items-center space-x-4">
              {step < 3 ? (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    type="button"
                    disabled={!canProceedToNextStep()}
                    className="px-8 py-3 bg-[#EED7C4] text-purple-900 hover:bg-[#E5C5B0] shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={handleNextStep}
                  >
                    <span className="flex items-center">
                      Next
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </span>
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    type="button"
                    onClick={handleConfirmBooking}
                    className="px-8 py-3 bg-[#EED7C4] text-purple-900 hover:bg-[#E5C5B0] shadow-lg transition-all duration-300 relative overflow-hidden"
                    disabled={isSubmitting}
                  >
                    <motion.div
                      className="absolute inset-0 bg-white opacity-20"
                      initial={{ x: "-100%" }}
                      animate={{ x: "100%" }}
                      transition={{
                        repeat: Infinity,
                        repeatType: "loop",
                        duration: 2,
                        ease: "linear",
                      }}
                    />
                    <span className="relative flex items-center">
                      {isSubmitting ? (
                        <>
                          <motion.div
                            className="w-4 h-4 border-2 border-purple-900 border-t-transparent rounded-full mr-2"
                            animate={{ rotate: 360 }}
                            transition={{
                              duration: 1,
                              repeat: Infinity,
                              ease: "linear",
                            }}
                          />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 w-4 h-4" />
                          Confirm Booking
                        </>
                      )}
                    </span>
                  </Button>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </Form>
    </div>
  );
}
