import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = await getToken({ req: request });

  // Protected routes (require authentication)
  const protectedRoutes = [
    "/dashboard",
    "/bookings",
    "/profile",
    "/vendor-management",
  ];

  // Auth routes (should not be accessible when logged in)
  const authRoutes = ["/auth/login", "/auth/register", "/auth/reset-password"];

  // Check if current route is protected
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  // Check if current route is auth route
  const isAuthRoute = authRoutes.includes(pathname);

  // Handle protected routes
  if (isProtectedRoute) {
    if (!token) {
      const url = new URL("/auth/login", request.url);
      url.searchParams.set("callbackUrl", request.url);
      return NextResponse.redirect(url);
    }

    // Vendor-specific routes protection
    if (pathname.startsWith("/vendor-management") && token?.role !== "VENDOR") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // Admin-specific routes protection
    if (pathname.startsWith("/admin") && token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // Handle auth routes (redirect if already logged in)
  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // API route protection
  if (pathname.startsWith("/api")) {
    const response = NextResponse.next();

    // CORS headers for API routes
    response.headers.set("Access-Control-Allow-Origin", "*");
    response.headers.set(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, DELETE, OPTIONS"
    );
    response.headers.set(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization"
    );

    // Auth protection for private API routes
    if (pathname.startsWith("/api/private") && !token) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images - .svg, .png, .jpg, .jpeg, .gif, .webp
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$|public/).*)",
  ],
};
