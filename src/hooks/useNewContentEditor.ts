"use client";

import { useState, useCallback, useRef } from "react";

interface UseContentEditorOptions {
  fileName: string;
  initialContent: Record<string, any>;
  autoSaveDelay?: number;
}

interface UseContentEditorReturn {
  content: Record<string, any>;
  updateField: (field: string, value: any) => void;
  saveContent: () => Promise<void>;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  lastSaved: Date | null;
  error: string | null;
}

export default function useNewContentEditor({
  fileName,
  initialContent,
  autoSaveDelay = 2000,
}: UseContentEditorOptions): UseContentEditorReturn {
  const [content, setContent] = useState(initialContent);
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const saveContent = useCallback(async () => {
    if (!hasUnsavedChanges) return;

    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/save-content", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileName,
          content,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setHasUnsavedChanges(false);
        setLastSaved(new Date());
        console.log("[CONTENT EDITOR] ✅ Contenu sauvegardé:", fileName);
      } else {
        throw new Error(result.error || "Erreur de sauvegarde");
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erreur inconnue";
      setError(errorMessage);
      console.error("[CONTENT EDITOR] ❌ Erreur sauvegarde:", errorMessage);
    } finally {
      setIsSaving(false);
    }
  }, [hasUnsavedChanges, fileName, content]);

  const scheduleAutoSave = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      saveContent();
    }, autoSaveDelay);
  }, [saveContent, autoSaveDelay]);

  const updateField = useCallback(
    (field: string, value: any) => {
      setContent((prevContent) => {
        const newContent = { ...prevContent, [field]: value };
        return newContent;
      });

      setHasUnsavedChanges(true);
      scheduleAutoSave();
    },
    [scheduleAutoSave],
  );

  return {
    content,
    updateField,
    saveContent,
    isSaving,
    hasUnsavedChanges,
    lastSaved,
    error,
  };
}
