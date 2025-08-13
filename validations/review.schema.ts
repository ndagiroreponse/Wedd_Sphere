import { z } from "zod";

export const reviewSchema = z.object({
  vendorId: z.string().min(1, "Vendor ID is required"),
  bookingId: z.string().min(1, "Booking ID is required"),
  rating: z.number().min(1).max(5),
  comment: z.string().min(10, "Comment must be at least 10 characters"),
});

export const reviewUpdateSchema = reviewSchema.partial();
