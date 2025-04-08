import { z } from "zod";

export const bookingSchema = z.object({
  vendorId: z.string().min(1, "Vendor ID is required"),
  customerId: z.string().min(1, "Customer ID is required"),
  serviceId: z.string().min(1, "Service ID is required"),
  date: z.date(),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  guests: z.number().optional(),
  amount: z.number().min(0, "Amount must be a positive number"),
  notes: z.string().optional(),
});

export const bookingUpdateSchema = bookingSchema.partial();
