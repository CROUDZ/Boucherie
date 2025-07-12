// Configuration pour les modes de l'application
export const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
export const isStaticMode = process.env.NEXT_PUBLIC_STATIC_MODE === "true";
export const isProductionStatic = isStaticMode && !isAdminMode;

// En mode statique de production, désactiver complètement les fonctionnalités d'édition
export const FEATURES = {
  ADMIN_ENABLED: isAdminMode && !isStaticMode,
  EDITING_ENABLED: isAdminMode && !isStaticMode,
  AUTH_ENABLED: isAdminMode && !isStaticMode,
  API_ENABLED: !isStaticMode,
} as const;

export default {
  isAdminMode,
  isStaticMode, 
  isProductionStatic,
  FEATURES,
};
