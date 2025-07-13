import { useState, useEffect, useCallback } from "react";

export interface ContentData {
  [key: string]: unknown;
}

export function useAdminContent(fileName: string) {
  const [content, setContent] = useState<ContentData>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAdminMode, setIsAdminMode] = useState(false);

  // Check if we're in admin mode
  useEffect(() => {
    setIsAdminMode(process.env.NEXT_PUBLIC_ADMIN_MODE === "true");
  }, []);

  // Charger le contenu
  const loadContent = useCallback(async () => {
    try {
      setLoading(true);

      if (isAdminMode) {
        // In admin mode, use the admin API route
        const response = await fetch(`/api/admin-content?file=${fileName}`);
        if (!response.ok) throw new Error("Failed to load content from API");
        const data = await response.json();
        setContent(data);
      } else {
        // In production mode, use static files
        const response = await fetch(`/content/${fileName}.json`);
        if (!response.ok)
          throw new Error("Failed to load content from static files");
        const data = await response.json();
        setContent(data);
      }

      setError(null);
    } catch (err) {
      setError("Erreur lors du chargement du contenu");
      console.error("Error loading content:", err);
    } finally {
      setLoading(false);
    }
  }, [fileName, isAdminMode]);

  // Sauvegarder le contenu
  const saveContent = useCallback(
    async (newContent: ContentData) => {
      if (!isAdminMode) {
        // In production mode, content saving is disabled
        setError("Sauvegarde non disponible en mode production");
        return false;
      }

      try {
        setSaving(true);
        const response = await fetch("/api/save-content", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fileName: `${fileName}.json`,
            content: newContent,
          }),
        });

        const result = await response.json();

        if (!result.success) {
          throw new Error(result.error || "Failed to save content");
        }

        setContent(newContent);
        setError(null);
        console.log(`✅ [SAVE] ${fileName} sauvegardé avec succès`);
        return true;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Erreur lors de la sauvegarde";
        setError(errorMessage);
        console.error("❌ [SAVE] Error saving content:", err);
        return false;
      } finally {
        setSaving(false);
      }
    },
    [fileName, isAdminMode],
  );

  // Mettre à jour une propriété spécifique
  const updateField = useCallback(
    (field: string, value: unknown) => {
      const newContent = { ...content, [field]: value };
      setContent(newContent);
      return newContent;
    },
    [content],
  );

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  return {
    content,
    loading,
    saving,
    error,
    updateField,
    saveContent,
    reload: loadContent,
    isAdminMode,
  };
}
