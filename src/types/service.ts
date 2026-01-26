export interface Service {
  id: string;
  name: string;
  description?: string;
  duration: number;
  category?: string;
  minPrice: number;
  maxPrice: number;
  images?: string[];
  vendorId: string;
  minGuests?: number;
  maxGuests?: number;
  isPopular?: boolean;
}
