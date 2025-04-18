// src/lib/api.ts
import { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

type ApiResponse<T> = {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
};

// API Fetch Utility Functions
export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`/api/${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Request failed");
    }

    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "An unknown error occurred",
    };
  }
}

export async function apiPost<T>(
  endpoint: string,
  body: unknown
): Promise<ApiResponse<T>> {
  return apiFetch<T>(endpoint, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function apiPut<T>(
  endpoint: string,
  body: unknown
): Promise<ApiResponse<T>> {
  return apiFetch<T>(endpoint, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export async function apiDelete(endpoint: string): Promise<ApiResponse<void>> {
  return apiFetch<void>(endpoint, {
    method: "DELETE",
  });
}

// Existing authentication functions
export async function authenticate(req: NextRequest, roles?: string[]) {
  const token = await getToken({ req });

  if (!token) {
    return { success: false, status: 401, message: "Unauthorized" };
  }

  if (roles && (!token.role || !roles.includes(token.role))) {
    return { success: false, status: 403, message: "Forbidden" };
  }

  return { success: true, token };
}

export function validatePaginationParams(
  page: number,
  limit: number,
  maxLimit = 100
) {
  if (isNaN(page) || page < 1) {
    return { success: false, message: "Invalid page number" };
  }

  if (isNaN(limit) || limit < 1 || limit > maxLimit) {
    return {
      success: false,
      message: `Limit must be between 1 and ${maxLimit}`,
    };
  }

  return { success: true };
}
