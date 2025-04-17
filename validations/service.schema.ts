import { z } from "zod";

export const serviceSchema = z.object({
  name: z.string().min(1, "Service name is required"),
  description: z.string().min(1, "Description is required"),
  price: z.number().min(0, "Price must be positive"),
  duration: z.number().min(1, "Duration must be at least 1 hour"),
  minGuests: z.number().optional(),
  maxGuests: z.number().optional(),
  isPopular: z.boolean().default(false),
});
