/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configuration de base
  reactStrictMode: true,
  swcMinify: true,
  
  // Variables d'environnement publiques
  env: {
    ADMIN_MODE: process.env.NEXT_PUBLIC_ADMIN_MODE || 'false',
  },

  // Configuration pour l'export statique
  ...(process.env.NODE_ENV === 'production' && {
    output: 'export',
    trailingSlash: true,
    images: {
      unoptimized: true,
    },
  }),

  // Redirection pour la page d'accueil en mode admin
  async redirects() {
    if (process.env.NEXT_PUBLIC_ADMIN_MODE === 'true') {
      return [
        {
          source: '/',
          destination: '/admin',
          permanent: false,
        },
      ];
    }
    return [];
  },
};

module.exports = nextConfig;
