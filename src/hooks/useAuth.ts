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

  console.log("🔧 useAuth - Variables d'environnement:", {
    isAdminMode,
    isDevelopment,
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_ADMIN_MODE: process.env.NEXT_PUBLIC_ADMIN_MODE,
  });

  const initAuth = useCallback(
    async (retryCount = 0) => {
      console.log(
        "🔄 initAuth appelé - isAdminMode:",
        isAdminMode,
        "isDevelopment:",
        isDevelopment,
      );

      try {
        setState((prev) => ({ ...prev, loading: true, error: null }));

        // En mode admin, vérifier l'authentification existante
        if (isAdminMode) {
          // Vérifier si l'utilisateur est déjà authentifié (token en localStorage)
          const authToken =
            typeof window !== "undefined"
              ? localStorage.getItem("admin_auth_token")
              : null;
          const userData =
            typeof window !== "undefined"
              ? localStorage.getItem("admin_user_data")
              : null;

          if (authToken && userData) {
            console.log(
              "✅ Token d'authentification et données utilisateur trouvés",
            );

            try {
              const user = JSON.parse(userData);
              setState({
                user: user,
                loading: false,
                error: null,
                retryCount: 0,
              });
              return;
            } catch (parseError) {
              console.error(
                "❌ Erreur lors du parsing des données utilisateur:",
                parseError,
              );
              // Supprimer les données corrompues
              if (typeof window !== "undefined") {
                localStorage.removeItem("admin_auth_token");
                localStorage.removeItem("admin_user_data");
              }
            }
          }

          // En développement, authentification automatique
          if (isDevelopment) {
            console.log(
              "✅ Mode admin en développement - Authentification automatique",
            );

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

            // Stocker le token et les données pour la cohérence
            if (typeof window !== "undefined") {
              localStorage.setItem("admin_auth_token", "dev-token");
              localStorage.setItem("admin_user_data", JSON.stringify(mockUser));
            }
            return;
          }
        }

        // Sans mode admin ou sans authentification, pas d'utilisateur connecté
        console.log(
          "❌ Pas d'authentification nécessaire ou mode admin désactivé",
        );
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
          setTimeout(
            () => {
              initAuth(retryCount + 1);
            },
            1000 * (retryCount + 1),
          );

          setState((prev) => ({
            ...prev,
            retryCount: retryCount + 1,
            error: `Tentative ${retryCount + 1}/${maxRetries}...`,
          }));
        } else {
          setState((prev) => ({
            ...prev,
            loading: false,
            error: "Échec de l'authentification après plusieurs tentatives",
          }));
        }
      }
    },
    [isAdminMode, isDevelopment],
  );

  // Initialisation à l'ouverture
  useEffect(() => {
    let isMounted = true;

    const setupAuth = async () => {
      if (!isMounted) return;
      await initAuth();
    };

    setupAuth();

    // Écouter les événements d'authentification réussie
    const handleAuthSuccess = () => {
      console.log("🔔 Événement d'authentification détecté");
      // Forcer une vérification de l'état
      if (isMounted) {
        setTimeout(() => {
          setupAuth();
        }, 100);
      }
    };

    if (typeof window !== "undefined") {
      window.addEventListener("admin-auth-success", handleAuthSuccess);

      return () => {
        isMounted = false;
        window.removeEventListener("admin-auth-success", handleAuthSuccess);
      };
    }

    return () => {
      isMounted = false;
    };
  }, [initAuth]);

  const login = useCallback(
    async (password?: string) => {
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
        const response = await fetch("/api/admin/auth", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ password }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Erreur d'authentification");
        }

        const { token, user } = await response.json();

        // Stocker le token et les données utilisateur
        if (typeof window !== "undefined") {
          localStorage.setItem("admin_auth_token", token);
          localStorage.setItem("admin_user_data", JSON.stringify(user));
        }

        console.log(
          "✅ Authentification réussie - Utilisateur connecté:",
          user,
        );

        setState({
          user: user,
          loading: false,
          error: null,
          retryCount: 0,
        });

        // Forcer un re-render en déclenchant un événement personnalisé
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("admin-auth-success"));
        }

        return true;
      } catch (error) {
        console.error("Erreur de connexion:", error);
        setState((prev) => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : "Erreur de connexion",
        }));
        return false;
      }
    },
    [initAuth, isAdminMode, isDevelopment],
  );

  const logout = useCallback(async () => {
    // Supprimer le token d'authentification et les données utilisateur
    if (typeof window !== "undefined") {
      localStorage.removeItem("admin_auth_token");
      localStorage.removeItem("admin_user_data");
    }

    console.log("🚪 Déconnexion effectuée");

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
    isAuthenticated: !!state.user && isAdminMode,
    isAdminMode,
    isDevelopment,
    debugInfo: {
      hasToken:
        typeof window !== "undefined"
          ? !!localStorage.getItem("admin_auth_token")
          : false,
      hasUserData:
        typeof window !== "undefined"
          ? !!localStorage.getItem("admin_user_data")
          : false,
      stateUser: !!state.user,
      envVars: {
        NODE_ENV: process.env.NODE_ENV,
        NEXT_PUBLIC_ADMIN_MODE: process.env.NEXT_PUBLIC_ADMIN_MODE,
      },
    },
  };
};
