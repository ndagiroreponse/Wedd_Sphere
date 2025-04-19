import {
  User,
  Vendor,
  Customer,
  Booking,
  Service,
  Review,
} from "@prisma/client";

export type VendorWithRelations = Vendor & {
  user: User;
  location: Location;
  services: Service[];
  reviews: Review[];
  bookings: Booking[];
  status: "PENDING" | "ACTIVE" | "SUSPENDED";
};

export type BookingWithRelations = Booking & {
  vendor: VendorWithRelations;
  customer: Customer & { user: User };
  service: Service;
  review?: Review;
};

export type ReviewWithRelations = Review & {
  vendor: VendorWithRelations;
  customer: Customer & { user: User };
  booking: Booking;
};
