import { z } from "zod";

export const bookingSchema = z.object({
  vendorId: z.string().min(1, "Vendor ID is required"),
  customerId: z.string().optional(),
  serviceId: z.string().min(1, "Service ID is required"),
  date: z.preprocess((arg) => {
    // Accept ISO date strings or Date objects and convert to Date
    if (typeof arg === "string" || arg instanceof Date) {
      const d = new Date(arg as any);
      return isNaN(d.getTime()) ? arg : d;
    }
    return arg;
  }, z.date()),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  guests: z.number().optional(),
  amount: z.number().min(0, "Amount must be a positive number"),
  notes: z.string().optional(),
});

export const bookingUpdateSchema = bookingSchema.partial();
