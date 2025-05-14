import { z } from "zod";

export const messageSchema = z.object({
  receiverId: z.string().min(1, "Receiver ID is required"),
  bookingId: z.string().optional(),
  content: z.string().min(1, "Message content is required"),
});
