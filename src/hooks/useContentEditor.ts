import { useState, useCallback } from "react";
import { useAdmin } from "@/contexts/AdminContext";

interface UseContentEditorOptions {
  filename: string;
  autoSave?: boolean;
  debounceMs?: number;
}

export const useContentEditor = ({ 
  filename, 
  autoSave = true, 
  debounceMs = 1000 
}: UseContentEditorOptions) => {
  const { addNotification, setIsSaving } = useAdmin();
  const [saveTimeout, setSaveTimeout] = useState<NodeJS.Timeout | null>(null);

  const saveContent = useCallback(async (content: any) => {
    try {
      setIsSaving(true);
      
      const response = await fetch('/api/save-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filename,
          content,
        }),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la sauvegarde');
      }

      addNotification({
        type: 'success',
        title: 'Sauvegarde réussie',
        message: `Contenu sauvegardé dans ${filename}`,
        autoClose: true,
        duration: 3000,
      });

    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      addNotification({
        type: 'error',
        title: 'Erreur de sauvegarde',
        message: 'Erreur lors de la sauvegarde',
        autoClose: true,
        duration: 5000,
      });
    } finally {
      setIsSaving(false);
    }
  }, [filename, addNotification, setIsSaving]);

  const updateContent = useCallback((key: string, value: any) => {
    // Annuler le timeout précédent
    if (saveTimeout) {
      clearTimeout(saveTimeout);
    }

    if (autoSave) {
      // Programmer la sauvegarde
      const timeout = setTimeout(() => {
        saveContent({ [key]: value });
      }, debounceMs);
      
      setSaveTimeout(timeout);
    }
  }, [saveContent, autoSave, debounceMs, saveTimeout]);

  const saveNow = useCallback((content: any) => {
    if (saveTimeout) {
      clearTimeout(saveTimeout);
      setSaveTimeout(null);
    }
    return saveContent(content);
  }, [saveContent, saveTimeout]);

  return {
    updateContent,
    saveNow,
    saveContent,
  };
};
