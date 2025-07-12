import { useState, useEffect, useCallback } from "react";
import { netlifyIdentity } from "@/lib/netlify-identity";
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
  const isNetlify = process.env.NETLIFY === "true" || typeof window !== "undefined" && window.location.hostname.includes('netlify');

  const initAuth = useCallback(async (retryCount = 0) => {
    try {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      // En mode admin + développement OU build admin local, simule un utilisateur authentifié
      if (isAdminMode && (isDevelopment || !isNetlify)) {
        console.log(
          "🔧 Mode admin local détecté - simulation utilisateur authentifié",
        );
        const mockUser: User = {
          id: "dev-user",
          email: "admin@dev.local",
          user_metadata: { full_name: "Admin Dev" },
          app_metadata: { roles: ["admin"] },
        };

        setState((prev) => ({
          ...prev,
          user: mockUser,
          loading: false,
          retryCount: 0,
        }));
        return;
      }

      // Sur Netlify en production avec mode admin, utiliser Netlify Identity
      if (isAdminMode && isNetlify) {
        console.log("🌐 Mode Netlify admin détecté - utilisation Netlify Identity");
        
        await netlifyIdentity.init();
        const currentUser = netlifyIdentity.getCurrentUser();

        // Si pas d'utilisateur connecté sur Netlify, on montre le login
        if (!currentUser) {
          setState((prev) => ({
            ...prev,
            user: null,
            loading: false,
            retryCount: 0,
          }));
          return;
        }

        setState((prev) => ({
          ...prev,
          user: currentUser,
          loading: false,
          retryCount: 0,
        }));
        return;
      }

      await netlifyIdentity.init();
      const currentUser = netlifyIdentity.getCurrentUser();

      setState((prev) => ({
        ...prev,
        user: currentUser,
        loading: false,
        retryCount: 0,
      }));
    } catch (error) {
      console.error("Auth initialization failed:", error);

      // Retry logic
      if (retryCount < 3) {
        const delay = Math.pow(2, retryCount) * 1000; // Exponential backoff
        setTimeout(() => {
          initAuth(retryCount + 1);
        }, delay);

        setState((prev) => ({
          ...prev,
          loading: true,
          retryCount: retryCount + 1,
          error: `Tentative de reconnexion (${retryCount + 1}/3)...`,
        }));
      } else {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: "Impossible de se connecter au service d'authentification",
        }));
      }
    }
  }, []);

  useEffect(() => {
    initAuth();

    const unsubscribe = netlifyIdentity.onAuthChange((user) => {
      setState((prev) => ({
        ...prev,
        user,
        loading: false,
        error: null,
        retryCount: 0,
      }));
    });

    return unsubscribe;
  }, [initAuth]);

  const login = useCallback(() => {
    try {
      setState((prev) => ({ ...prev, error: null }));

      // En mode développement, simule une connexion immédiate
      if (isAdminMode && isDevelopment) {
        console.log("🔧 Connexion simulée en mode développement");
        const mockUser: User = {
          id: "dev-user",
          email: "admin@dev.local",
          user_metadata: { full_name: "Admin Dev" },
          app_metadata: { roles: ["admin"] },
        };
        setState((prev) => ({ ...prev, user: mockUser }));
        return;
      }

      netlifyIdentity.login();
    } catch (error) {
      console.error("Login failed:", error);
      setState((prev) => ({
        ...prev,
        error: "Échec de la connexion. Veuillez réessayer.",
      }));
    }
  }, []);

  const logout = useCallback(() => {
    try {
      setState((prev) => ({ ...prev, error: null }));

      // En mode développement, simule une déconnexion
      if (isAdminMode && isDevelopment) {
        setState((prev) => ({ ...prev, user: null }));
        return;
      }

      netlifyIdentity.logout();
    } catch (error) {
      console.error("Logout failed:", error);
      setState((prev) => ({
        ...prev,
        error: "Échec de la déconnexion. Veuillez réessayer.",
      }));
    }
  }, []);

  const isAdmin = useCallback(() => {
    return state.user?.app_metadata?.roles?.includes("admin") || false;
  }, [state.user]);

  const retry = useCallback(() => {
    initAuth();
  }, [initAuth]);

  return {
    user: state.user,
    loading: state.loading,
    error: state.error,
    retryCount: state.retryCount,
    login,
    logout,
    retry,
    isAdmin: isAdmin(),
    isAuthenticated: !!state.user,
  };
};
