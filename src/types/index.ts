import { User, Booking, Service, Review } from "@prisma/client";
import { Message, Notification } from "@prisma/client";

export type UserWithRelations = User & {
  messagesSent: Message[];
  messagesReceived: Message[];
  notifications: Notification[];
};

export type MessageWithSender = Message & {
  sender: Pick<User, "id" | "name" | "image" | "role">;
};

export type NotificationWithUser = Notification & {
  user: Pick<User, "id" | "name" | "image">;
};
export type VendorWithRelations = {
  user: User;
  location: Location;
  services: Service[];
  reviews: Review[];
  bookings: Booking[];
  status: "PENDING" | "ACTIVE" | "SUSPENDED";
};

export type BookingWithRelations = Booking & {
  user: User;
  service: Service;
  review?: Review;
  reviews: Review[];
};

export type ReviewWithRelations = Review & {
  user: User;
  booking: Booking;
};
