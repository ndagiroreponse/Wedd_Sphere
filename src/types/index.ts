import { User, Booking, Service, Review } from "@prisma/client";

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
