import { useCallback, useEffect, useRef } from "react";
import { useAdmin } from "@/contexts/AdminContext";
import { ContentField } from "@/types/admin";

interface UseAutoSaveOptions {
  delay?: number;
  onSave: (fields: ContentField[]) => Promise<void>;
  enabled?: boolean;
}

export const useAutoSave = ({
  delay = 3000,
  onSave,
  enabled = true,
}: UseAutoSaveOptions) => {
  const { autoSave, hasUnsavedChanges, addNotification } = useAdmin();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isAutoSavingRef = useRef(false);
  const lastFieldsRef = useRef<ContentField[]>([]);

  const scheduleAutoSave = useCallback(
    (fields: ContentField[]) => {
      // Sauvegarder les champs pour référence
      lastFieldsRef.current = fields;

      // Vérifier toutes les conditions nécessaires
      if (
        !enabled ||
        !autoSave ||
        !hasUnsavedChanges ||
        isAutoSavingRef.current
      ) {
        return;
      }

      // Clear existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Schedule new auto-save
      timeoutRef.current = setTimeout(async () => {
        if (!autoSave || !hasUnsavedChanges) {
          return;
        }

        try {
          isAutoSavingRef.current = true;
          await onSave(lastFieldsRef.current);

          addNotification({
            type: "info",
            title: "Auto-sauvegarde",
            message: "Vos modifications ont été sauvegardées automatiquement",
            autoClose: true,
            duration: 2000,
          });
        } catch (error) {
          console.error("Erreur lors de l'auto-sauvegarde:", error);
          addNotification({
            type: "warning",
            title: "Auto-sauvegarde échouée",
            message:
              "Une erreur est survenue lors de la sauvegarde automatique",
            autoClose: true,
            duration: 3000,
          });
        } finally {
          isAutoSavingRef.current = false;
        }
      }, delay);
    },
    [enabled, autoSave, hasUnsavedChanges, onSave, delay, addNotification],
  );

  const cancelAutoSave = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  // Effet pour réagir aux changements d'autoSave
  useEffect(() => {
    if (!autoSave && timeoutRef.current) {
      cancelAutoSave();
    }
  }, [autoSave, cancelAutoSave]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cancelAutoSave();
    };
  }, [cancelAutoSave]);

  return {
    scheduleAutoSave,
    cancelAutoSave,
    isAutoSaving: isAutoSavingRef.current,
  };
};
