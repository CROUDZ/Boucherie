import { FEATURES } from "@/lib/app-config";
import { useAuth } from "./useAuth";

export const useAdminMode = () => {
  // Vérification défensive
  let authData;
  try {
    authData = useAuth();
  } catch (error) {
    console.error("Erreur useAuth dans useAdminMode:", error);
    authData = {
      isAuthenticated: false,
      isDevelopment: false,
      user: null,
      loading: false,
      error: null,
      retryCount: 0,
      login: async () => {},
      logout: async () => {},
      refreshAuth: async () => {},
    };
  }

  const { isAuthenticated, isDevelopment, user, loading, login, logout } =
    authData;

  const isAdminMode = FEATURES.ADMIN_ENABLED && FEATURES.EDITING_ENABLED;
  const canEdit = isAdminMode && isAuthenticated && isDevelopment;

  return {
    isAdminMode,
    isAuthenticated,
    canEdit,
    isDevelopment,
    user,
    loading,
    login,
    logout,
  };
};
