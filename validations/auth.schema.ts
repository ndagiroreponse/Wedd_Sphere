import { Role } from "@prisma/client";
import { z } from "zod";

// Password validation function
const passwordValidation = z
  .string()
  .min(8, { message: "Password must be at least 8 characters long" })
  .refine(
    (password) => {
      // Check for at least one uppercase letter
      const hasUppercase = /[A-Z]/.test(password);
      // Check for at least one lowercase letter
      const hasLowercase = /[a-z]/.test(password);
      // Check for at least one number
      const hasNumber = /\d/.test(password);
      // Check for at least one special character
      const hasSpecialChar = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(
        password
      );

      return hasUppercase && hasLowercase && hasNumber && hasSpecialChar;
    },
    {
      message:
        "Password must include uppercase and lowercase letter, number, and a special character",
    }
  );

// The schema for the user data
// In your user.schema.ts
export const userSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  role: z.nativeEnum(Role),
  phone: z.string().optional(),
  image: z.string().optional(),
  interests: z.array(z.string()).optional(),
  emailVerified: z.date().optional(),
  phoneVerified: z.date().optional(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .optional(),
});

// For create, you can extend this with required password
export const createUserSchema = userSchema.extend({
  password: z.string().min(8, "Password must be at least 8 characters"),
});

// The schema for the forgot password
export const ForgotPasswordSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email format"),
});

// The schema for the reset password
export const ResetPasswordSchema = z
  .object({
    currentPassword: passwordValidation,

    newPassword: passwordValidation,

    confirmPassword: z.string().min(8, {
      message: "Confirm Password must be at least 8 characters long",
    }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

export const AddressSchema = z.object({
  city: z.string(),
  country: z.string(),
  state: z.string(),
  street: z.string(),
});
