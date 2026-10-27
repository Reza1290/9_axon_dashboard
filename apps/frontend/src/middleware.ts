import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("axon_token")?.value;
  const { pathname } = request.nextUrl;

  const isAuthRoute = pathname.startsWith("/login");
  const isProtectedRoute =
    pathname === "/" ||
    pathname.startsWith("/canvas") ||
    pathname.startsWith("/sales") ||
    pathname.startsWith("/customers") ||
    pathname.startsWith("/orders");

  if (!token && isProtectedRoute) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (token && isAuthRoute) {
    const homeUrl = new URL("/", request.url);
    return NextResponse.redirect(homeUrl);
  }

  if (pathname.startsWith("/orders")) {
    const canvasUrl = new URL("/canvas", request.url);
    return NextResponse.redirect(canvasUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/canvas/:path*",
    "/sales/:path*",
    "/customers/:path*",
    "/orders/:path*",
    "/login",
  ],
};
