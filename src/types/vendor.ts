export interface Vendor {
  id: string;
  userId: string;
  name: string;
  email: string;
  status: string;
  phone?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zip?: string;
  latitude?: number;
  longitude?: number;
  profilePicture?: string;
  coverPicture?: string;
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
  };
  verified?: boolean;
  isFeatured?: boolean;
  isPremium?: boolean;
  isSubscribed?: boolean;
  subscriptionPlan?: string;
  subscriptionStartDate?: Date;
  subscriptionEndDate?: Date;
  businessName: string;
  categories?: Category[];
  description?: string;
  services?: Service[];
  gallery: string[];
  location?: {
    id: string;
    address: string;
  };
  pricing: Pricing[];
  rating?: number | string | null;
  reviewCount?: number;
  reviews?: Review[];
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
  | "TRANSPORTATION"
  | "FLORAL"
  | "COOKING"
  | "DECORATION";

interface Service {
  id: string;
  name: string;
  description?: string;
  duration: number;
  price: number;
  vendorId: string;
  createdAt: Date;
  updatedAt: Date;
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
  vendorId: string;
  rating: number;
  comment: string;
  createdAt: Date;
}
