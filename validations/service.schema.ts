import { z } from "zod";

export const serviceSchema = z.object({
  name: z.string().min(1, "Service name is required"),
  description: z.string().min(1, "Description is required"),
  minPrice: z.number().min(0, "Minimum price must be positive"),
  maxPrice: z.number().min(0, "Maximum price must be positive"),
  duration: z.number().min(1, "Duration must be at least 1 hour"),
  minGuests: z.number().optional(),
  maxGuests: z.number().optional(),
  isPopular: z.boolean().default(false),
}).refine(
  (data) => data.maxPrice >= data.minPrice,
  {
    message: "Maximum price must be greater than or equal to minimum price",
    path: ["maxPrice"],
  }
);
