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
  const [tempChanges] = useState(new Map()); // tu sembles ne pas l’utiliser ailleurs

  const loadContent = useCallback(
    async (forceRefresh = false) => {
      try {
        setLoading(true);
        setError(null);

        let rawContent: T;


        // Côté client : si des tempChanges valides existent, les appliquer, sinon prendre rawContent
        if (typeof window !== "undefined" && tempChanges.size > 0) {
          console.log("🔄 Application des changements temporaires");
          setContent(tempChanges as unknown as T);
        }
        
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
        console.error("Error loading content:", err);
      } finally {
        setLoading(false);
      }
    },
    [contentFile, isArrayType, tempChanges],
  );

  useEffect(() => {
    loadContent(false);
  }, [loadContent]);

  const refetch = useCallback(async () => {
    await loadContent(true);
  }, [loadContent]);

  return useMemo(
    () => ({
      content: isArrayType && !content ? ([] as unknown as T) : content,
      loading,
      error,
      refetch,
    }),
    [content, loading, error, refetch, isArrayType],
  );
}
