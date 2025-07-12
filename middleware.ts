import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  // En mode export statique, bloquer complètement l'accès aux routes API
  if (process.env.FORCE_STATIC_EXPORT === "true") {
    if (request.nextUrl.pathname.startsWith("/api/")) {
      return new NextResponse("API not available in static mode", { status: 404 });
    }
    return NextResponse.next();
  }

  // Logique middleware pour mode dev/admin uniquement
  const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";

  // Redirection ou logique spécifique au mode admin
  if (isAdminMode && request.nextUrl.pathname === "/admin") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
