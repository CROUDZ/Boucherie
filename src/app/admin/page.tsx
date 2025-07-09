'use client';

import { useEffect } from 'react';
import Head from 'next/head';

export default function AdminPage() {
  useEffect(() => {
    // Charger Netlify CMS de façon dynamique
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/netlify-cms@^2.0.0/dist/netlify-cms.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      // Nettoyer le script au démontage du composant
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  return (
    <>
      <Head>
        <title>Admin - Boucherie</title>
        <meta name="robots" content="noindex" />
      </Head>
      <div id="nc-root"></div>
    </>
  );
}
