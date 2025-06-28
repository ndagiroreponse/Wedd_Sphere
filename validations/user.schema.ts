import { Role } from "@prisma/client";
import { z } from "zod";

export const userUpdateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format"),
  image: z.string().optional(),
  phone: z.string().optional(),
  role: z.enum(["CUSTOMER", "VENDOR", "ADMIN"]),
});

// Base schema with common fields
const baseUserSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  role: z.nativeEnum(Role),
  phone: z.string().optional(),
  image: z.string().optional(),
  interests: z.array(z.string()).optional(),
  emailVerified: z.date().optional(),
  phoneVerified: z.date().optional(),
  bio: z.string().optional(),
  location: z
    .object({
      address: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      zipCode: z.string().optional(),
      country: z.string().optional(),
    })
    .optional(),
});

// Schema for creating users (password required)
export const createUserSchema = baseUserSchema.extend({
  password: z.string().min(8, "Password must be at least 8 characters long"),
});

// Schema for updating users (password optional, but if provided must be valid)
export const updateUserSchema = baseUserSchema.extend({
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .optional()
    .or(z.literal("")), // Allow empty string
});

// Default export for backward compatibility
export const userSchema = baseUserSchema.extend({
  password: z.string().optional(),
});

export const userLoginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
});
export const userForgotPasswordSchema = z.object({
  email: z.string().email("Invalid email format"),
});
export const userResetPasswordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters long"),
  token: z.string().min(1, "Token is required"),
});
export const userVerifyEmailSchema = z.object({
  token: z.string().min(1, "Token is required"),
});
export const userResendVerificationSchema = z.object({
  email: z.string().email("Invalid email format"),
});
export const userChangePasswordSchema = z.object({
  oldPassword: z
    .string()
    .min(8, "Old password must be at least 8 characters long"),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters long"),
});
export const userUpdatePasswordSchema = z.object({
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters long"),
});
export const userUpdateEmailSchema = z.object({
  email: z.string().email("Invalid email format"),
});
export const userUpdatePhoneSchema = z.object({
  phone: z.string().optional(),
});

export const userUpdateImageSchema = z.object({
  image: z.string().optional(),
});
export const userUpdateRoleSchema = z.object({
  role: z.enum(["CUSTOMER", "VENDOR", "ADMIN"]),
});
export const userUpdateStatusSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE"]),
});
export const userUpdateNotificationSchema = z.object({
  notification: z.enum(["EMAIL", "SMS"]),
});
export const userUpdateNotificationStatusSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE"]),
});
export const userUpdateNotificationTypeSchema = z.object({
  type: z.enum(["EMAIL", "SMS"]),
});
export const userUpdateNotificationTypeStatusSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE"]),
});
