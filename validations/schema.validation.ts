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
export const userSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
  password: z.string().min(8),
  interests: z.array(z.string()).min(3),
  phone: z.string().optional(),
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

export const vendorSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  phone: z.string().optional(),
  avatar: z.string().optional(),
  address: AddressSchema.optional(),
  access: z.enum(["VIEWER", "COMMENTER", "EDITOR"]),
  organizationId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Payment validation schema
export const paymentSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().default("RWF"),
  type: z.enum(["CREDIT_CARD", "MOBILE_MONEY"]),
  description: z.string().optional(),

  // Credit card fields
  cardLastFour: z.string().length(4).optional(),
  cardExpiryMonth: z.string().length(2).optional(),
  cardExpiryYear: z.string().length(2).optional(),
  cardHolderName: z.string().optional(),

  // Mobile money fields
  phoneNumber: z
    .string()
    .regex(/^\+?[0-9]{10,12}$/)
    .optional(),
  provider: z.enum(["MTN", "AIRTEL"]).optional(),

  pricingTierId: z.string(),
  organizationId: z.string().optional(),
});

export const contactSalesSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  workEmail: z.string().email("Invalid email address"),
  jobTitle: z.string().min(1, "Job title is required"),
  phoneNumber: z.string().min(1, "Phone number is required"),
  expectedUsers: z.string().min(1, "Expected number of users is required"),
  message: z.string(),
  organizationId: z.string().optional(),
});

export const feedbackSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(1, "Subject is required"),
  message: z.string().min(1, "Message is required"),
  organizationId: z.string().optional(),
  status: z.enum(["PENDING", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(),
});

export const feedbackReplySchema = z.object({
  message: z.string().min(1, "Message is required"),
  feedbackId: z.string().min(1, "Feedback ID is required"),
});
