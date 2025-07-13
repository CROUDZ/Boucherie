"use client";

import React, { useState } from "react";

interface DownloadButtonProps {
  className?: string;
}

export default function DownloadBuildButton({
  className = "",
}: DownloadButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [message, setMessage] = useState("");

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      setMessage("Génération du build en cours...");

      const response = await fetch("/api/download-build/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password: "admin123" }),
      });

      // Vérifier le type de contenu de la réponse
      const contentType = response.headers.get("content-type");

      if (!response.ok) {
        // Si c'est du HTML (page 404), on a une erreur de routage
        if (contentType?.includes("text/html")) {
          throw new Error(
            "Erreur : endpoint /api/download-build/ introuvable ou mal configuré.",
          );
        }

        // Si c'est du JSON, on peut parser l'erreur
        if (contentType?.includes("application/json")) {
          const error = await response.json();
          throw new Error(
            error.error || error.message || "Erreur lors du téléchargement",
          );
        }

        // Sinon, erreur générique
        throw new Error(
          `Erreur HTTP ${response.status}: ${response.statusText}`,
        );
      }

      // Vérifier que la réponse est bien un fichier ZIP
      if (!contentType?.includes("application/zip")) {
        throw new Error(
          "Réponse inattendue : le serveur n'a pas retourné un fichier ZIP.",
        );
      }

      // Créer un blob à partir de la réponse
      const blob = await response.blob();

      // Créer un lien de téléchargement
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `site-statique-${new Date().toISOString().split("T")[0]}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      setMessage("Téléchargement terminé !");
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error("Erreur téléchargement:", error);
      setMessage(
        `Erreur: ${error instanceof Error ? error.message : "Erreur inconnue"}`,
      );
      setTimeout(() => setMessage(""), 5000);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <button
        onClick={handleDownload}
        disabled={isDownloading}
        className={`
          w-full px-6 py-3 rounded-lg font-semibold text-white
          ${
            isDownloading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 active:bg-blue-800"
          }
          transition-colors duration-200
          flex items-center justify-center space-x-2
        `}
      >
        {isDownloading ? (
          <>
            <svg
              className="animate-spin w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                className="opacity-25"
              />
              <path
                fill="currentColor"
                d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 0 1 4 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                className="opacity-75"
              />
            </svg>
            <span>Génération en cours...</span>
          </>
        ) : (
          <>
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <span>Télécharger Build Statique</span>
          </>
        )}
      </button>

      {message && (
        <div
          className={`
          p-3 rounded-lg text-sm
          ${
            message.includes("Erreur")
              ? "bg-red-100 text-red-700 border border-red-200"
              : "bg-green-100 text-green-700 border border-green-200"
          }
        `}
        >
          {message}
        </div>
      )}

      <div className="text-sm text-gray-600 space-y-2">
        <p className="font-medium">📦 Ce téléchargement inclut :</p>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li>
            Build Next.js statique complet (dossier{" "}
            <code className="bg-gray-100 px-1 rounded">out/</code>)
          </li>
          <li>Toutes les pages HTML générées</li>
          <li>Assets optimisés (CSS, JS, images)</li>
          <li>Fichiers SEO (sitemap, robots.txt, manifest)</li>
          <li>Prêt pour déploiement sur tout hébergeur statique</li>
        </ul>

        <div className="mt-3 p-2 bg-blue-50 border-l-4 border-blue-400">
          <p className="text-blue-700 text-xs">
            💡 <strong>Conseil :</strong> Ce fichier peut être déployé sur
            Netlify, Vercel, GitHub Pages, ou tout serveur web statique.
          </p>
        </div>
      </div>
    </div>
  );
}
