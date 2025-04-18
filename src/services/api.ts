import { User } from "@/types/user";
import { Vendor } from "@/types/vendor";
import { Booking, Review } from "@prisma/client";
import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(async (config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Common CRUD operations
export const fetchAll = async (endpoint: string, params = {}) => {
  try {
    const response = await api.get(endpoint, { params });
    return response.data;
  } catch (error) {
    console.error(`Error fetching ${endpoint}:`, error);
    throw error;
  }
};

export const fetchOne = async (endpoint: string, id: string) => {
  try {
    const response = await api.get(`${endpoint}/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching ${endpoint}/${id}:`, error);
    throw error;
  }
};

export const create = async <T>(endpoint: string, data: T) => {
  try {
    const response = await api.post<T>(endpoint, data);
    return response.data;
  } catch (error) {
    console.error(`Error creating ${endpoint}:`, error);
    throw error;
  }
};

export const update = async <T>(endpoint: string, id: string, data: T) => {
  try {
    const response = await api.put<T>(`${endpoint}/${id}`, data);
    return response.data;
  } catch (error) {
    console.error(`Error updating ${endpoint}/${id}:`, error);
    throw error;
  }
};

export const remove = async (endpoint: string, id: string) => {
  try {
    const response = await api.delete(`${endpoint}/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting ${endpoint}/${id}:`, error);
    throw error;
  }
};

export const vendorService = {
  getAll: (params = {}) => fetchAll("/vendors", params),
  getById: (id: string) => fetchOne("/vendors", id),
  create: (data: Vendor) => create("/vendors", data),
  update: (id: string, data: Partial<Vendor>) => update("/vendors", id, data),
  delete: (id: string) => remove("/vendors", id),
};

export const userService = {
  getAll: (params = {}) => fetchAll("/users", params),
  getById: (id: string) => fetchOne("/users", id),
  create: (data: User) => create("/users", data),
  update: (id: string, data: User) => update("/users", id, data),
  delete: (id: string) => remove("/users", id),
};

export const bookingService = {
  getAll: (params = {}) => fetchAll("/bookings", params),
  getById: (id: string) => fetchOne("/bookings", id),
  create: (data: Booking) => create("/bookings", data),
  update: (id: string, data: Booking) => update("/bookings", id, data),
  delete: (id: string) => remove("/bookings", id),
};

export const reviewService = {
  getAll: (params = {}) => fetchAll("/reviews", params),
  getById: (id: string) => fetchOne("/reviews", id),
  create: (data: Review) => create("/reviews", data),
  update: (id: string, data: Review) => update("/reviews", id, data),
  delete: (id: string) => remove("/reviews", id),
};
