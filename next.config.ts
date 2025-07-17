import type { NextConfig } from "next";

const adminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";

const nextConfig: NextConfig = {
  // Utilise "export" uniquement si on est pas en mode admin (statique sinon)
  output: adminMode ? undefined : "export",

  // Répertoire de sortie personnalisé
  distDir: "out",

  // Ajoute un slash à la fin des URLs (utile pour le hosting statique comme Netlify)
  trailingSlash: true,

  // Pour désactiver l'optimisation automatique des images (obligatoire pour output: export)
  images: {
    unoptimized: true,
  },

  // Ignore les erreurs ESLint lors du build (utile en dev mais à activer en prod si possible)
  eslint: {
    ignoreDuringBuilds: true,
  },

  // Ignore les erreurs TypeScript lors du build (à utiliser prudemment !)
  /*typescript: {
    ignoreBuildErrors: true,
  },*/
};

export default nextConfig;
