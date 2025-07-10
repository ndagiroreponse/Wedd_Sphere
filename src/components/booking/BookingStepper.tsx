"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { motion } from "framer-motion";
import { CalendarPicker } from "./CalendarPicker";
import { ServiceSelector } from "./ServiceSelector";
import { PaymentMethods } from "./PaymentMethods";
import { BookingSummary } from "./BookingSummary";
import { Vendor } from "@/types/vendor";
import { Service } from "@/types/service";

const bookingSchema = z.object({
  serviceId: z.string().min(1, "Service is required"),
  date: z.date(),
  timeSlot: z.string().min(1, "Time slot is required"),
  paymentMethod: z.enum(["MOMO", "AIRTEL_MONEY"]),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

export function BookingStepper({ vendor }: { vendor: Vendor }) {
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      serviceId: "",
      date: new Date(),
      timeSlot: "",
      paymentMethod: "MOMO",
    },
  });

  const onSubmit = (data: BookingFormValues) => {
    console.log("Booking submitted:", data);
    // Handle payment processing and booking confirmation
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        {[1, 2, 3, 4].map((stepNumber) => (
          <div key={stepNumber} className="flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                step >= stepNumber
                  ? "bg-pink-600 text-white"
                  : "bg-gray-200 text-gray-600"
              }`}
            >
              {stepNumber}
            </div>
            <span className="text-sm mt-2">
              {stepNumber === 1 && "Service"}
              {stepNumber === 2 && "Date"}
              {stepNumber === 3 && "Payment"}
              {stepNumber === 4 && "Confirm"}
            </span>
          </div>
        ))}
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: step > 1 ? 50 : -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: step > 1 ? -50 : 50 }}
            transition={{ duration: 0.3 }}
          >
            {step === 1 && (
              <ServiceSelector
                vendor={vendor}
                onSelect={(service: Service) => {
                  setSelectedService(service);
                  form.setValue("serviceId", service.id);
                }}
                selectedService={selectedService}
              />
            )}
            {step === 2 && (
              <CalendarPicker
                vendorId={vendor.id}
                onSelect={(date: Date, timeSlot: string) => {
                  form.setValue("date", date);
                  form.setValue("timeSlot", timeSlot);
                }}
              />
            )}
            {step === 3 && <PaymentMethods />}
            {step === 4 && (
              <BookingSummary vendor={vendor} service={selectedService} />
            )}
          </motion.div>

          <div className="flex justify-between">
            {step > 1 && (
              <Button
                type="button"
                className="bg-white text-black rounded-md shadow shadow-black mb-2"
                onClick={() => setStep(step - 1)}
              >
                Back
              </Button>
            )}
            {step < 4 ? (
              <Button
                type="button"
                className="bg-white text-black rounded-md shadow shadow-black mb-2"
                onClick={() => {
                  if (step === 1 && !form.getValues("serviceId")) {
                    form.setError("serviceId", {
                      message: "Please select a service",
                    });
                    return;
                  }
                  if (step === 2 && !form.getValues("timeSlot")) {
                    form.setError("timeSlot", {
                      message: "Please select a time slot",
                    });
                    return;
                  }
                  setStep(step + 1);
                }}
              >
                Next
              </Button>
            ) : (
              <Button
                type="submit"
                className="bg-pink-600 text-white rounded-md shadow shadow-black mb-2"
              >
                Confirm Booking
              </Button>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}
