"use client";

import React from "react";

export default function PlatformWarning() {
  const isNetlify = process.env.NETLIFY === "true" || 
    (typeof window !== "undefined" && window.location.hostname.includes('netlify'));
  const isVercel = process.env.VERCEL === "1" ||
    (typeof window !== "undefined" && (
      window.location.hostname.includes('vercel.app') || 
      window.location.hostname.includes('.vercel.app')
    ));

  const platform = isNetlify ? 'Netlify' : isVercel ? 'Vercel' : null;

  if (!platform) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 max-w-md mx-auto">
      <div className="bg-orange-100 border-l-4 border-orange-500 p-4 rounded-lg shadow-lg">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-orange-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-orange-800">
              Mode {platform} Détecté
            </h3>
            <div className="mt-2 text-sm text-orange-700">
              <p>
                {platform === 'Netlify' ? (
                  <>Les modifications sont temporaires sur Netlify. Pour persister les changements, 
                  vous devrez rebuilder le site ou utiliser un CMS externe.</>
                ) : (
                  <>Les modifications sont temporaires sur Vercel (système de fichiers en lecture seule). 
                  Utilisez le bouton "Générer site statique" pour créer une version téléchargeable 
                  avec vos modifications.</>
                )}
              </p>
            </div>
            <div className="mt-4">
              <div className="-mx-2 -my-1.5 flex">
                <button
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      const url = platform === 'Netlify' 
                        ? "https://docs.netlify.com/cms/"
                        : "https://vercel.com/docs/concepts/functions/serverless-functions#file-system";
                      window.open(url, "_blank");
                    }
                  }}
                  className="bg-orange-50 px-2 py-1.5 rounded-md text-sm font-medium text-orange-800 hover:bg-orange-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-orange-50 focus:ring-orange-600"
                >
                  En savoir plus
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
