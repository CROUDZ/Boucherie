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

      // En mode admin, vérifier l'authentification existante
      if (isAdminMode) {
        // Vérifier si l'utilisateur est déjà authentifié (token en localStorage)
        const authToken = typeof window !== 'undefined' ? localStorage.getItem('admin_auth_token') : null;
        
        if (authToken) {
          console.log("✅ Token d'authentification trouvé");
          
          const user: User = {
            id: "admin-user",
            email: "admin@boucherie.local",
            app_metadata: {},
            user_metadata: {
              full_name: "Administrateur",
            },
          };

          setState({
            user: user,
            loading: false,
            error: null,
            retryCount: 0,
          });
          return;
        }

        // En développement, authentification automatique
        if (isDevelopment) {
          console.log("✅ Mode admin en développement - Authentification automatique");
          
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
          
          // Stocker le token pour la cohérence
          if (typeof window !== 'undefined') {
            localStorage.setItem('admin_auth_token', 'dev-token');
          }
          return;
        }
      }

      // Sans mode admin ou sans authentification, pas d'utilisateur connecté
      console.log("❌ Pas d'authentification nécessaire ou mode admin désactivé");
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

  const login = useCallback(async (password?: string) => {
    if (!isAdminMode) {
      setState((prev) => ({
        ...prev,
        error: "Mode admin désactivé",
      }));
      return false;
    }

    // En développement, connexion automatique
    if (isDevelopment) {
      await initAuth();
      return true;
    }

    // En production, vérifier le mot de passe
    if (!password) {
      setState((prev) => ({
        ...prev,
        error: "Mot de passe requis",
      }));
      return false;
    }

    try {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      // Appeler l'API d'authentification
      const response = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur d\'authentification');
      }

      const { token, user } = await response.json();

      // Stocker le token
      if (typeof window !== 'undefined') {
        localStorage.setItem('admin_auth_token', token);
      }

      setState({
        user: user,
        loading: false,
        error: null,
        retryCount: 0,
      });

      return true;
    } catch (error) {
      console.error('Erreur de connexion:', error);
      setState((prev) => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Erreur de connexion',
      }));
      return false;
    }
  }, [initAuth, isAdminMode, isDevelopment]);

  const logout = useCallback(async () => {
    // Supprimer le token d'authentification
    if (typeof window !== 'undefined') {
      localStorage.removeItem('admin_auth_token');
    }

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
