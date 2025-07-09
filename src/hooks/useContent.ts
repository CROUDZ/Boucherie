import { useState, useEffect, useCallback, useMemo } from 'react';

interface ContentData {
  [key: string]: unknown;
}

// Cache en mémoire pour éviter les appels répétés
const contentCache = new Map<string, ContentData>();
const cacheTimestamps = new Map<string, number>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export function useContent<T = ContentData>(contentFile: string): {
  content: T | null;
  loading: boolean;
  error: string | null;
} {
  const [content, setContent] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fonction de vérification du cache
  const isCacheValid = useCallback((key: string): boolean => {
    const timestamp = cacheTimestamps.get(key);
    return timestamp ? (Date.now() - timestamp) < CACHE_DURATION : false;
  }, []);

  // Fonction de chargement du contenu avec cache
  const loadContent = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Vérifier le cache en premier
      if (contentCache.has(contentFile) && isCacheValid(contentFile)) {
        const cachedContent = contentCache.get(contentFile) as T;
        setContent(cachedContent);
        setLoading(false);
        return;
      }
      
      // Pour static export, charger directement depuis /api/content/
      let response = await fetch(`/api/content/${contentFile}`, {
        headers: {
          'Cache-Control': 'public, max-age=300', // 5 minutes
        },
      });
      
      // Si ça ne marche pas, essayer le fallback
      if (!response.ok) {
        console.warn(`Failed to load from /api/content/${contentFile}, trying fallback...`);
        
        // Essayer de charger directement depuis le répertoire content copié dans public
        response = await fetch(`/content/${contentFile}`, {
          headers: {
            'Cache-Control': 'public, max-age=300',
          },
        });
        
        if (!response.ok) {
          throw new Error(`Failed to load content: ${contentFile} (${response.status})`);
        }
      }
      
      const data = await response.json() as T;
      
      // Mettre en cache
      contentCache.set(contentFile, data as ContentData);
      cacheTimestamps.set(contentFile, Date.now());
      
      setContent(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      console.error('Error loading content:', err);
    } finally {
      setLoading(false);
    }
  }, [contentFile, isCacheValid]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  // Mémoriser le résultat pour éviter les re-renders inutiles
  return useMemo(() => ({ content, loading, error }), [content, loading, error]);
}
