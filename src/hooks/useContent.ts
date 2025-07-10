import { useState, useEffect, useCallback, useMemo } from 'react';
import { getStaticContent, loadContentClientSide } from '@/lib/static-content';

interface ContentData {
  [key: string]: unknown;
}

export function useContent<T = ContentData>(contentFile: string): {
  content: T | null;
  loading: boolean;
  error: string | null;
} {
  const [content, setContent] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fonction de chargement du contenu
  const loadContent = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Pour l'export statique, utiliser le contenu statique d'abord
      if (typeof window === 'undefined') {
        // Côté serveur, utiliser le contenu statique
        const staticContent = getStaticContent<T>(contentFile);
        setContent(staticContent);
        setLoading(false);
        return;
      }
      
      // Côté client, essayer de charger dynamiquement avec fallback
      try {
        const dynamicContent = await loadContentClientSide<T>(contentFile);
        setContent(dynamicContent);
      } catch (clientError) {
        console.warn('Falling back to static content:', clientError);
        // Fallback vers le contenu statique
        const staticContent = getStaticContent<T>(contentFile);
        setContent(staticContent);
      }
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      console.error('Error loading content:', err);
    } finally {
      setLoading(false);
    }
  }, [contentFile]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  // Mémoriser le résultat pour éviter les re-renders inutiles
  return useMemo(() => ({ content, loading, error }), [content, loading, error]);
}
