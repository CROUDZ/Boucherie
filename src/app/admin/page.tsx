'use client';

import { useEffect } from 'react';

export default function AdminPage() {
  useEffect(() => {
    // Rediriger vers l'admin Netlify CMS
    if (typeof window !== 'undefined') {
      window.location.href = '/admin/index.html';
    }
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
        <p>Redirection vers l&apos;administration...</p>
        <p className="mt-2">
          <a 
            href="/admin/index.html" 
            className="text-red-600 hover:underline"
          >
            Cliquez ici si la redirection ne fonctionne pas
          </a>
        </p>
      </div>
    </div>
  );
}
