export interface Booking {
  id: string;
  vendorId: string;
  userId: string;
  serviceId: string;
  date: Date;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
  createdAt: Date;
}
