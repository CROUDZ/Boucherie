import { useState, useEffect, useCallback, useMemo } from "react";
import { getStaticContent, loadContentClientSide } from "@/lib/static-content";
import { vercelContentManager } from "@/lib/vercel-content-manager";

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
  const [content, setContent] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tempChanges, setTempChanges] = useState(new Map());

  // Extraire le nom du fichier sans extension
  const fileName = contentFile.replace(".json", "");

  // Écouter les changements temporaires de Vercel
  useEffect(() => {
    const unsubscribe = vercelContentManager.subscribe((changes) => {
      setTempChanges(new Map(changes));
    });

    return unsubscribe;
  }, []);

  // Fonction de chargement du contenu
  const loadContent = useCallback(
    async (forceRefresh = false) => {
      try {
        setLoading(true);
        setError(null);

        let rawContent: T;

        // Pour l'export statique, utiliser le contenu statique d'abord
        if (typeof window === "undefined") {
          // Côté serveur, utiliser le contenu statique
          rawContent = getStaticContent<T>(contentFile);
        } else {
          // Côté client, essayer de charger dynamiquement avec fallback
          try {
            // Si forceRefresh est true, charger directement depuis l'API sans cache
            if (forceRefresh) {
              console.log(
                `[BUILD SYNC] 🔄 Rechargement forcé de ${contentFile}`,
              );

              // Priorité pour /content/ qui contient les dernières modifications
              let response = await fetch(`/content/${contentFile}`, {
                cache: "no-store",
                headers: {
                  "Cache-Control": "no-cache",
                  Pragma: "no-cache",
                },
              });

              if (!response.ok) {
                // Fallback vers l'API
                response = await fetch(`/api/content/${contentFile}`, {
                  cache: "no-store",
                  headers: {
                    "Cache-Control": "no-cache",
                    Pragma: "no-cache",
                  },
                });
              }

              if (response.ok) {
                console.log(
                  `[BUILD SYNC] ✅ Contenu rechargé : ${contentFile}`,
                );
                rawContent = (await response.json()) as T;
              } else {
                throw new Error("Failed to fetch from API");
              }
            } else {
              // Sinon, utiliser la fonction normale avec cache désactivé pour la sync
              rawContent = await loadContentClientSide<T>(contentFile);
            }
          } catch (clientError) {
            console.warn(
              "[BUILD SYNC] ⚠️ Falling back to static content:",
              clientError,
            );
            // Fallback vers le contenu statique
            rawContent = getStaticContent<T>(contentFile);
          }
        }

        // Appliquer les modifications temporaires de Vercel si nécessaires
        if (typeof window !== "undefined") {
          const finalContent = vercelContentManager.applyChanges(
            fileName,
            rawContent,
          );
          setContent(finalContent as T);
        } else {
          setContent(rawContent);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
        console.error("Error loading content:", err);
      } finally {
        setLoading(false);
      }
    },
    [contentFile, fileName],
  );

  // Effet pour réappliquer les changements temporaires quand ils changent
  useEffect(() => {
    if (content && typeof window !== "undefined") {
      const updatedContent = vercelContentManager.applyChanges(
        fileName,
        content,
      );
      if (JSON.stringify(updatedContent) !== JSON.stringify(content)) {
        setContent(updatedContent as T);
      }
    }
  }, [tempChanges, fileName]);

  useEffect(() => {
    loadContent(false);
  }, [loadContent]);

  // Fonction refetch qui force le rechargement sans cache
  const refetch = useCallback(async () => {
    await loadContent(true);
  }, [loadContent]);

  // Mémoriser le résultat pour éviter les re-renders inutiles
  return useMemo(
    () => ({ content, loading, error, refetch }),
    [content, loading, error, refetch],
  );
}
