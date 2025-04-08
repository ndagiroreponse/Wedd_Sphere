import { z } from "zod";

export const vendorSchema = z.object({
  businessName: z
    .string()
    .min(2, "Business name must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  categories: z.array(z.string()).min(1, "Select at least one category"),
  address: z.string().min(5, "Address must be at least 5 characters"),
  city: z.string().min(2, "City must be at least 2 characters"),
  state: z.string().min(2, "State must be at least 2 characters"),
  zipCode: z.string().min(3, "Zip code must be at least 3 characters"),
  country: z.string().min(2, "Country must be at least 2 characters"),
  services: z.array(
    z.object({
      name: z.string().min(2, "Service name must be at least 2 characters"),
      description: z
        .string()
        .min(10, "Description must be at least 10 characters"),
      price: z.number().min(0, "Price must be a positive number"),
      duration: z.number().min(1, "Duration must be at least 1 hour"),
    })
  ),
  pricing: z.array(
    z.object({
      name: z.string().min(2, "Package name must be at least 2 characters"),
      description: z
        .string()
        .min(10, "Description must be at least 10 characters"),
      price: z.number().min(0, "Price must be a positive number"),
      features: z.array(z.string()).min(1, "Add at least one feature"),
    })
  ),
});

export const vendorUpdateSchema = vendorSchema.partial();
