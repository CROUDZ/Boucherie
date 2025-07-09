import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // Définir les headers de cache pour les différents types de ressources
  const pathname = request.nextUrl.pathname;

  // Cache pour les contenus statiques (1 heure)
  if (pathname.startsWith('/api/content/')) {
    response.headers.set('Cache-Control', 'public, max-age=3600, s-maxage=3600');
    response.headers.set('CDN-Cache-Control', 'public, max-age=86400');
  }

  // Cache pour les assets statiques (1 an)
  if (pathname.startsWith('/_next/static/') || 
      pathname.startsWith('/images/') || 
      pathname.startsWith('/icons/') ||
      pathname.match(/\.(jpg|jpeg|png|gif|webp|svg|ico|woff|woff2|ttf|otf|css|js)$/)) {
    response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  }

  // Headers de sécurité et performance
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'origin-when-cross-origin');
  
  // Preload Link headers pour les ressources critiques
  if (pathname === '/') {
    response.headers.set('Link', [
      '</fonts/inter-var.woff2>; rel=preload; as=font; type=font/woff2; crossorigin',
      '</_next/static/css/app/layout.css>; rel=preload; as=style',
    ].join(', '));
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/admin (admin routes)
     * - _next/webpack-hmr (hot reload)
     */
    '/((?!api/admin|_next/webpack-hmr).*)',
  ],
};
