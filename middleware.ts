import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  // Ne pas exécuter en mode export statique
  if (process.env.FORCE_STATIC_EXPORT === "true") {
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
