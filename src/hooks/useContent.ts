import { useState, useEffect, useCallback, useMemo } from "react";

interface ContentData {
  [key: string]: unknown;
}

export function useContent<T = ContentData>(
  contentFile: string,
): {
  content: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
} {
  const isArrayType = useMemo(() => {
    return (
      contentFile.includes("products") ||
      contentFile.includes("gallery") ||
      contentFile.includes("list")
    );
  }, [contentFile]);

  const [content, setContent] = useState<T | null>(
    isArrayType ? ([] as unknown as T) : null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadContent = useCallback(
    async (forceRefresh = false) => {
      try {
        setLoading(true);
        setError(null);

        // Chargement effectif du fichier JSON
        const timestamp = forceRefresh ? `?t=${Date.now()}` : "";
        const response = await fetch(`/content/${contentFile}${timestamp}`);
        
        if (!response.ok) {
          throw new Error(`Failed to load ${contentFile}`);
        }
        
        const data: T = await response.json();
        setContent(data);
        
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
        console.error("Error loading content:", err);
      } finally {
        setLoading(false);
      }
    },
    [contentFile],
  );

  useEffect(() => {
    loadContent(false);
  }, [loadContent]);

  const refetch = useCallback(async () => {
    await loadContent(true);
  }, [loadContent]);

  return useMemo(
    () => ({
      content,
      loading,
      error,
      refetch,
    }),
    [content, loading, error, refetch],
  );
}