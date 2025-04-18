import { z } from "zod";

export const vendorSchema = z.object({
  businessName: z.string().min(1, "Business name is required"),
  description: z.string().optional(),
  categories: z.array(z.string()).optional(),
  logo: z.string().optional(),
  coverImage: z.string().optional(),
  socialLinks: z
    .object({
      facebook: z.string().url("Invalid URL").optional(),
      instagram: z.string().url("Invalid URL").optional(),
      twitter: z.string().url("Invalid URL").optional(),
      website: z.string().url("Invalid URL").optional(),
    })
    .optional(),
  contact: z
    .object({
      phone: z.string().min(1, "Phone number is required"),
      email: z.string().email("Invalid email").optional(),
    })
    .optional(),
  gallery: z.array(z.string()).optional(),
  services: z
    .array(
      z.object({
        name: z.string().min(1, "Service name is required"),
        description: z.string().min(1, "Description is required"),
        price: z.number().min(0, "Price must be positive"),
        duration: z.number().min(1, "Duration must be at least 1 hour"),
        minGuests: z.number().optional(),
        maxGuests: z.number().optional(),
      })
    )
    .optional(),
  pricing: z
    .array(
      z.object({
        name: z.string().min(1, "Package name is required"),
        description: z.string().min(1, "Description is required"),
        price: z.number().min(0, "Price must be positive"),
        features: z
          .array(z.string())
          .min(1, "At least one feature is required"),
      })
    )
    .optional(),
  location: z
    .object({
      address: z.string().min(1, "Address is required"),
      city: z.string().min(1, "City is required"),
      state: z.string().min(1, "State is required"),
      zipCode: z.string().min(1, "Zip code is required"),
      country: z.string().min(1, "Country is required"),
    })
    .optional(),
  availability: z
    .object({
      days: z.array(z.string()).min(1, "At least one day is required"),
      timeSlots: z.array(
        z.object({
          start: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format"),
          end: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format"),
        })
      ),
    })
    .optional(),
  policies: z
    .object({
      cancellation: z.string().min(1, "Cancellation policy is required"),
      refund: z.string().min(1, "Refund policy is required"),
      privacy: z.string().min(1, "Privacy policy is required"),
    })
    .optional(),
  testimonials: z
    .array(
      z.object({
        name: z.string().min(1, "Name is required"),
        feedback: z.string().min(1, "Feedback is required"),
        rating: z.number().min(1).max(5),
      })
    )
    .optional(),
});
