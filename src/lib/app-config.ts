// Configuration pour les modes de l'application
export const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
export const isStaticMode = process.env.NEXT_PUBLIC_STATIC_MODE === "true";
export const isProductionStatic = isStaticMode && !isAdminMode;

// Debug des variables d'environnement (seulement en développement)
if (typeof window === "undefined" && process.env.NODE_ENV === "development") {
  console.log("🔧 App Config Debug:");
  console.log("  NEXT_PUBLIC_ADMIN_MODE:", process.env.NEXT_PUBLIC_ADMIN_MODE);
  console.log(
    "  NEXT_PUBLIC_STATIC_MODE:",
    process.env.NEXT_PUBLIC_STATIC_MODE,
  );
  console.log("  isAdminMode:", isAdminMode);
  console.log("  isStaticMode:", isStaticMode);
}

// NOUVELLE LOGIQUE : Admin activé si ADMIN_MODE=true ET que ce n'est pas explicitement en mode statique
export const FEATURES = {
  ADMIN_ENABLED: isAdminMode && !isStaticMode,
  EDITING_ENABLED: isAdminMode && !isStaticMode,
  AUTH_ENABLED: isAdminMode && !isStaticMode,
  API_ENABLED: !isStaticMode,
} as const;

// Debug des features (seulement en développement)
if (typeof window === "undefined" && process.env.NODE_ENV === "development") {
  console.log("  FEATURES.ADMIN_ENABLED:", FEATURES.ADMIN_ENABLED);
  console.log("  FEATURES.EDITING_ENABLED:", FEATURES.EDITING_ENABLED);
}

export default {
  isAdminMode,
  isStaticMode,
  isProductionStatic,
  FEATURES,
};
