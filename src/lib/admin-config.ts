/**
 * Configuration centrale pour l'interface d'administration
 */
export const adminConfig = {
  // Paramètres de l'auto-sauvegarde
  autoSave: {
    defaultEnabled: true,
    defaultDelay: 3000, // 3 secondes
    maxRetries: 3,
  },

  // Paramètres des notifications
  notifications: {
    defaultDuration: 5000, // 5 secondes
    maxNotifications: 5,
    autoClose: true,
  },

  // Paramètres de validation
  validation: {
    defaultRules: {
      title: {
        min: 3,
        max: 100,
      },
      description: {
        min: 10,
        max: 500,
      },
      email: {
        pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$",
      },
      phone: {
        pattern: "^[0-9\\s\\-\\+\\(\\)]+$",
      },
    },
  },

  // Paramètres des fichiers
  files: {
    supportedContentFiles: [
      "home.json",
      "about.json",
      "products.json",
      "contact.json",
    ],
    maxImageSize: 5 * 1024 * 1024, // 5MB
    supportedImageTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  },

  // Paramètres d'authentification
  auth: {
    maxRetries: 3,
    retryDelay: 1000, // Base delay in ms (will use exponential backoff)
  },

  // Messages par défaut
  messages: {
    success: {
      save: "Vos modifications ont été enregistrées avec succès",
      autoSave: "Sauvegarde automatique effectuée",
      upload: "Fichier téléchargé avec succès",
      load: "Données chargées avec succès",
    },
    error: {
      save: "Erreur lors de la sauvegarde",
      load: "Erreur lors du chargement des données",
      upload: "Erreur lors du téléchargement du fichier",
      validation: "Erreurs de validation détectées",
      auth: "Erreur d'authentification",
      network: "Erreur de connexion réseau",
    },
    warning: {
      unsavedChanges: "Vous avez des modifications non sauvegardées",
      largeFile:
        "Le fichier est volumineux et peut prendre du temps à télécharger",
      autoSaveFailed: "La sauvegarde automatique a échoué",
    },
    info: {
      loading: "Chargement en cours...",
      saving: "Sauvegarde en cours...",
      uploading: "Téléchargement en cours...",
      autoSaveScheduled: "Sauvegarde automatique programmée",
    },
  },

  // Paramètres de l'interface
  ui: {
    animations: {
      duration: 200, // ms
      easing: "ease-in-out",
    },
    breakpoints: {
      mobile: 768,
      tablet: 1024,
      desktop: 1280,
    },
  },
} as const;

export type AdminConfig = typeof adminConfig;
