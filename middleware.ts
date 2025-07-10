import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // En production, protéger l'accès à l'admin
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // En mode développement, laisser l'accès libre
    if (process.env.NODE_ENV === 'development') {
      return NextResponse.next();
    }

    // En production, vérifier s'il y a une authentification
    // Ici vous pouvez ajouter votre logique d'authentification
    const adminPassword = request.cookies.get('admin-auth')?.value;
    
    if (!adminPassword || adminPassword !== process.env.ADMIN_PASSWORD) {
      // Rediriger vers une page de connexion ou retourner 404
      return new NextResponse(null, { status: 404 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*']
};
