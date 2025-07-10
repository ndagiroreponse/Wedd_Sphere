export interface Service {
  id: string;
  name: string;
  description?: string;
  duration: number;
  price: number;
  vendorId: string;
  minGuests?: number;
  maxGuests?: number;
}
