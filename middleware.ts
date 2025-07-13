import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // 🚫 BLOC 1: Mode statique - Aucune API accessible
  if (process.env.FORCE_STATIC_EXPORT === "true") {
    if (pathname.startsWith("/api/")) {
      return new NextResponse("API not available in static export", {
        status: 404,
      });
    }
    return NextResponse.next();
  }

  // 🚫 BLOC 2: Protection des routes admin
  if (pathname.startsWith("/api/admin/")) {
    const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";

    if (!isAdminMode) {
      return new NextResponse("Admin mode required", { status: 403 });
    }
  }

  // 🚫 BLOC 3: Bloquer les anciennes routes de build (deprecated)
  const deprecatedRoutes = [
    "/api/build/",
    "/api/build-with-changes/",
    "/api/download-build/",
    "/api/download-static/",
    "/api/admin-build/",
  ];

  if (deprecatedRoutes.some((route) => pathname.startsWith(route))) {
    return new NextResponse("Route deprecated - Use /api/admin/build-static/", {
      status: 410,
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static files
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
