'use client';

import { useEffect } from 'react';

export default function AdminPage() {
  useEffect(() => {
    // Rediriger vers le fichier HTML de Netlify CMS
    if (typeof window !== 'undefined') {
      window.location.href = '/admin/index.html';
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Redirection vers l'interface d'administration...</p>
        <p className="text-sm text-gray-500 mt-2">
          Si la redirection ne fonctionne pas, 
          <a href="/admin/index.html" className="text-blue-600 hover:underline ml-1">
            cliquez ici
          </a>
        </p>
      </div>
    </div>
  );
}
