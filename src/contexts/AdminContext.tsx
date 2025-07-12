"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
} from "react";
import { AdminNotification, AdminState } from "@/types/admin";
import { FEATURES } from "@/lib/app-config";

interface AdminContextType extends AdminState {
  // Notifications
  addNotification: (
    notification: Omit<AdminNotification, "id" | "timestamp">,
  ) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;

  // Loading states
  setIsLoading: (loading: boolean) => void;
  setIsSaving: (saving: boolean) => void;

  // File management
  setCurrentFile: (filename: string | null) => void;
  setHasUnsavedChanges: (changes: boolean) => void;
  setLastSaved: (date: Date) => void;

  // UI states
  setPreviewMode: (preview: boolean) => void;

  // Utilities
  resetState: () => void;
}

const initialState: AdminState = {
  notifications: [],
  isLoading: false,
  isSaving: false,
  lastSaved: null,
  hasUnsavedChanges: false,
  currentFile: null,
  previewMode: false,
  autoSave: false, // Désactivé par défaut - sauvegarde manuelle uniquement
};

const AdminContext = createContext<AdminContextType | undefined>(undefined);

// Contexte vide pour le mode statique
const EmptyAdminContext: AdminContextType = {
  ...initialState,
  addNotification: () => {},
  removeNotification: () => {},
  clearNotifications: () => {},
  setIsLoading: () => {},
  setIsSaving: () => {},
  setCurrentFile: () => {},
  setHasUnsavedChanges: () => {},
  setLastSaved: () => {},
  setPreviewMode: () => {},
  resetState: () => {},
};

export function AdminProvider({ children }: { children: ReactNode }) {
  // PRIORITÉ ABSOLUE : En mode statique, ne JAMAIS créer de state réactif
  if (!FEATURES.ADMIN_ENABLED || !FEATURES.EDITING_ENABLED) {
    return (
      <AdminContext.Provider value={EmptyAdminContext}>
        {children}
      </AdminContext.Provider>
    );
  }

  const [state, setState] = useState<AdminState>(initialState);

  const addNotification = useCallback(
    (notification: Omit<AdminNotification, "id" | "timestamp">) => {
      const id = Date.now().toString();
      const newNotification: AdminNotification = {
        ...notification,
        id,
        timestamp: new Date(),
        autoClose: notification.autoClose ?? true,
        duration: notification.duration ?? 5000,
      };

      setState((prev) => ({
        ...prev,
        notifications: [...prev.notifications, newNotification],
      }));

      // Auto-remove notification
      if (newNotification.autoClose) {
        setTimeout(() => {
          removeNotification(id);
        }, newNotification.duration);
      }
    },
    [],
  );

  const removeNotification = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  }, []);

  const clearNotifications = useCallback(() => {
    setState((prev) => ({ ...prev, notifications: [] }));
  }, []);

  const setIsLoading = useCallback((isLoading: boolean) => {
    setState((prev) => ({ ...prev, isLoading }));
  }, []);

  const setIsSaving = useCallback((isSaving: boolean) => {
    setState((prev) => ({ ...prev, isSaving }));
  }, []);

  const setCurrentFile = useCallback((currentFile: string | null) => {
    setState((prev) => ({ ...prev, currentFile }));
  }, []);

  const setHasUnsavedChanges = useCallback((hasUnsavedChanges: boolean) => {
    setState((prev) => ({ ...prev, hasUnsavedChanges }));
  }, []);

  const setLastSaved = useCallback((lastSaved: Date) => {
    setState((prev) => ({ ...prev, lastSaved }));
  }, []);

  const setPreviewMode = useCallback((previewMode: boolean) => {
    setState((prev) => ({ ...prev, previewMode }));
  }, []);

  const resetState = useCallback(() => {
    setState(initialState);
  }, []);

  return (
    <AdminContext.Provider
      value={{
        ...state,
        addNotification,
        removeNotification,
        clearNotifications,
        setIsLoading,
        setIsSaving,
        setCurrentFile,
        setHasUnsavedChanges,
        setLastSaved,
        setPreviewMode,
        resetState,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    // En mode production, retourner des valeurs par défaut au lieu de lancer une erreur
    return {
      notifications: [],
      isLoading: false,
      isSaving: false,
      lastSaved: null,
      hasUnsavedChanges: false,
      currentFile: null,
      previewMode: false,
      autoSave: false,
      addNotification: () => {},
      removeNotification: () => {},
      clearNotifications: () => {},
      setIsLoading: () => {},
      setIsSaving: () => {},
      setCurrentFile: () => {},
      setHasUnsavedChanges: () => {},
      setLastSaved: () => {},
      setPreviewMode: () => {},
      resetState: () => {},
    };
  }
  return context;
}
