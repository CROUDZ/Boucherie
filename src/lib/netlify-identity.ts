import { User, NetlifyIdentityConfig } from "@/types/admin";

declare global {
  interface Window {
    netlifyIdentity: {
      init: (config?: NetlifyIdentityConfig) => void;
      open: (tab?: string) => void;
      close: () => void;
      currentUser: () => User | null;
      on: (event: string, callback: (user: User | null) => void) => void;
      off: (event: string, callback: (user: User | null) => void) => void;
      logout: () => void;
      refresh: () => Promise<string>;
    };
  }
}

class NetlifyIdentityService {
  private isInitialized = false;

  async init(): Promise<void> {
    if (this.isInitialized) return;

    return new Promise((resolve) => {
      if (typeof window === "undefined") {
        resolve();
        return;
      }

      // Charger le script Netlify Identity
      if (!document.querySelector('script[src*="netlify-identity"]')) {
        const script = document.createElement("script");
        script.src =
          "https://identity.netlify.com/v1/netlify-identity-widget.js";
        script.onload = () => {
          window.netlifyIdentity.init();
          this.isInitialized = true;
          resolve();
        };
        document.head.appendChild(script);
      } else {
        this.isInitialized = true;
        resolve();
      }
    });
  }

  getCurrentUser(): User | null {
    if (typeof window === "undefined" || !window.netlifyIdentity) {
      return null;
    }
    return window.netlifyIdentity.currentUser();
  }

  login(): void {
    if (typeof window !== "undefined" && window.netlifyIdentity) {
      window.netlifyIdentity.open("login");
    }
  }

  logout(): void {
    if (typeof window !== "undefined" && window.netlifyIdentity) {
      window.netlifyIdentity.logout();
    }
  }

  onAuthChange(callback: (user: User | null) => void): () => void {
    if (typeof window === "undefined" || !window.netlifyIdentity) {
      return () => {};
    }

    window.netlifyIdentity.on("login", callback);
    window.netlifyIdentity.on("logout", callback);

    return () => {
      window.netlifyIdentity.off("login", callback);
      window.netlifyIdentity.off("logout", callback);
    };
  }

  async getToken(): Promise<string | null> {
    const user = this.getCurrentUser();
    if (!user) return null;

    try {
      return await window.netlifyIdentity.refresh();
    } catch (error) {
      console.error("Erreur lors de la récupération du token:", error);
      return null;
    }
  }
}

export const netlifyIdentity = new NetlifyIdentityService();
