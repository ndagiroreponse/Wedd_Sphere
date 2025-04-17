import { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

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
