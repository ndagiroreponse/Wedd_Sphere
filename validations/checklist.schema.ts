import { z } from "zod";

export const checklistSchema = z.object({
  title: z.string().min(1, "Title is required"),
  dueDate: z.date().optional(),
  items: z.array(
    z.object({
      title: z.string().min(1, "Item title is required"),
      dueDate: z.date().optional(),
      notes: z.string().optional(),
      vendorId: z.string().optional(),
    })
  ),
  isCompleted: z.boolean().optional(),
  customerId: z.string().optional(),
  vendorId: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  checklistId: z.string().optional(),
});
