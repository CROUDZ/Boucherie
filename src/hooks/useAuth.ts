import { useState, useEffect, useCallback } from "react";
import { User } from "@/types/admin";

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  retryCount: number;
}

export const useAuth = () => {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
    retryCount: 0,
  });

  const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
  const isDevelopment = process.env.NODE_ENV === "development";

  const initAuth = useCallback(async (retryCount = 0) => {
    console.log("🔄 initAuth appelé - isAdminMode:", isAdminMode, "isDevelopment:", isDevelopment);
    
    try {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      // En mode admin + développement, simule un utilisateur authentifié
      if (isAdminMode && isDevelopment) {
        console.log("✅ Mode admin en développement - Utilisateur authentifié automatiquement");
        
        const mockUser: User = {
          id: "dev-user",
          email: "admin@dev.local",
          app_metadata: {},
          user_metadata: {
            full_name: "Admin Dev",
          },
        };

        setState({
          user: mockUser,
          loading: false,
          error: null,
          retryCount: 0,
        });
        return;
      }

      // En production ou sans mode admin, pas d'authentification
      console.log("❌ Pas d'authentification nécessaire");
      setState({
        user: null,
        loading: false,
        error: null,
        retryCount: 0,
      });

    } catch (error) {
      console.error("Erreur d'authentification:", error);
      
      const maxRetries = 3;
      if (retryCount < maxRetries) {
        console.log(`🔄 Tentative ${retryCount + 1}/${maxRetries}`);
        setTimeout(() => {
          initAuth(retryCount + 1);
        }, 1000 * (retryCount + 1));
        
        setState((prev) => ({ 
          ...prev, 
          retryCount: retryCount + 1,
          error: `Tentative ${retryCount + 1}/${maxRetries}...`
        }));
      } else {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: "Échec de l'authentification après plusieurs tentatives",
        }));
      }
    }
  }, [isAdminMode, isDevelopment]);

  // Initialisation à l'ouverture
  useEffect(() => {
    let isMounted = true;

    const setupAuth = async () => {
      if (!isMounted) return;
      await initAuth();
    };

    setupAuth();

    return () => {
      isMounted = false;
    };
  }, [initAuth]);

  const login = useCallback(async () => {
    if (!isAdminMode || !isDevelopment) {
      setState((prev) => ({
        ...prev,
        error: "Authentification disponible uniquement en mode développement admin",
      }));
      return;
    }

    // En développement, connexion automatique
    await initAuth();
  }, [initAuth, isAdminMode, isDevelopment]);

  const logout = useCallback(async () => {
    setState({
      user: null,
      loading: false,
      error: null,
      retryCount: 0,
    });
  }, []);

  const refreshAuth = useCallback(async () => {
    await initAuth();
  }, [initAuth]);

  return {
    user: state.user,
    loading: state.loading,
    error: state.error,
    retryCount: state.retryCount,
    login,
    logout,
    refreshAuth,
    isAuthenticated: !!state.user,
    isAdminMode,
    isDevelopment,
  };
};
