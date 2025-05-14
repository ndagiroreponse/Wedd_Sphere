export interface UserData {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  image?: string;
  interests?: string[];
  location?: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  bio?: string;
  emailVerified?: Date;
  phoneVerified?: Date;
  role?: "USER" | "CUSTOMER" | "VENDOR" | "ADMIN";
  createdAt?: Date;
  updatedAt?: Date;
}
export interface User {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  image?: string;
  interests?: string[];
  location?: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  bio?: string;
  emailVerified?: Date;
  phoneVerified?: Date;
  password: string;
  role: "USER" | "CUSTOMER" | "VENDOR" | "ADMIN";
  createdAt?: Date;
  updatedAt?: Date;
}

export type UserFormData = {
  name: string;
  email: string;
  role: Role;
  phone?: string;
  image?: string;
  interests?: string[];
  emailVerified?: Date;
  phoneVerified?: Date;
  password: string;
  bio?: string;
  location?: {
    address?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
};

export type Role = "USER" | "CUSTOMER" | "VENDOR" | "ADMIN";
