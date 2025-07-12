"use client";

import React, { useState } from "react";

export default function NetlifyRebuildButton() {
  const [isRebuilding, setIsRebuilding] = useState(false);
  const [lastRebuild, setLastRebuild] = useState<Date | null>(null);
  
  const isNetlify = process.env.NETLIFY === "true" || 
    (typeof window !== "undefined" && window.location.hostname.includes('netlify'));

  if (!isNetlify) return null;

  const handleRebuild = async () => {
    try {
      setIsRebuilding(true);
      
      // Appeler l'API de build de Netlify
      const response = await fetch('/api/admin-build', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: 'Rebuild déclenché depuis l\'interface admin'
        })
      });

      if (response.ok) {
        setLastRebuild(new Date());
        alert('Rebuild déclenché avec succès ! Le site sera mis à jour dans quelques minutes.');
      } else {
        throw new Error('Erreur lors du rebuild');
      }
    } catch (error) {
      console.error('Erreur rebuild:', error);
      alert('Erreur lors du rebuild. Veuillez réessayer.');
    } finally {
      setIsRebuilding(false);
    }
  };

  return (
    <div className="fixed bottom-20 right-4 z-50">
      <button
        onClick={handleRebuild}
        disabled={isRebuilding}
        className={`
          px-4 py-2 rounded-lg font-medium text-sm shadow-lg transition-all duration-200 flex items-center gap-2
          ${isRebuilding 
            ? "bg-gray-400 cursor-not-allowed" 
            : "bg-blue-600 hover:bg-blue-700 text-white"
          }
        `}
        title="Rebuilder le site pour persister les modifications"
      >
        {isRebuilding ? (
          <>
            <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
            Rebuild en cours...
          </>
        ) : (
          <>
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Rebuild Site
          </>
        )}
      </button>
      
      {lastRebuild && (
        <div className="mt-2 text-xs text-gray-600 bg-white rounded px-2 py-1 shadow">
          Dernier rebuild: {lastRebuild.toLocaleTimeString()}
        </div>
      )}
    </div>
  );
}
