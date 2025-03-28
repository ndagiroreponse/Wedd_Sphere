export interface Vendor {
  id: string;
  userId: string;
  businessName: string;
  category: Category;
  description: string;
  services: Service[];
  gallery: string[];
  pricing: Pricing[];
  reviews: Review[];
  createdAt: Date;
  updatedAt: Date;
}

export type Category =
  | "VENUE"
  | "PLANNER"
  | "PHOTOGRAPHER"
  | "ATTIRE"
  | "MAKEUP"
  | "CATERING"
  | "ENTERTAINMENT"
  | "DECOR"
  | "STATIONERY"
  | "TRANSPORTATION";

interface Service {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
}

interface Pricing {
  id: string;
  serviceId: string;
  price: number;
  description: string;
}

interface Review {
  id: string;
  userId: string;
  rating: number;
  comment: string;
  createdAt: Date;
}
