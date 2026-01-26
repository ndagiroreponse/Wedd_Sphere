export interface Vendor {
  id: string;
  userId: string;
  name: string;
  email: string;
  image?: string;
  coverImage?: string;
  phoneNumber?: string;
  category?: Category;
  interests: string[];
  createdBy?: string;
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
  isFavorite?: boolean;
  isBlocked?: boolean;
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
    city: string;
    state: string;
    zipCode: string;
    country: string;
    latitude: number;
    longitude: number;
    locationType: string;
    createdAt: Date;
    updatedAt: Date;
  };
  pricing: Pricing[];
  rating: number;
  reviewCount: number;
  reviews?: Review[];
  minPrice?: number;
  maxPrice?: number;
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

export interface Service {
  id: string;
  name: string;
  description?: string;
  duration: number;
  minPrice: number;
  maxPrice: number;
  isFavorite?: boolean;
  isBooked?: boolean;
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
