"use client";

import React, { useState } from "react";
import JSZip from "jszip";

interface ClientSideBuildDownloadProps {
  className?: string;
}

export default function ClientSideBuildDownload({
  className = "",
}: ClientSideBuildDownloadProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [message, setMessage] = useState("");

  const downloadClientSideBuild = async () => {
    try {
      setIsDownloading(true);
      setMessage("Génération du build côté client...");

      const zip = new JSZip();

      // Liste des fichiers statiques à inclure
      const staticFiles = [
        "public/default-image.webp",
        "public/icon-192x192.png",
        "public/icon-512x512.png",
        "public/fonts/inter-var.woff2",
        "content/home.json",
        "content/about.json",
        "content/contact.json",
        "content/products.json",
      ];

      // Ajouter les fichiers de contenu JSON
      for (const file of staticFiles) {
        try {
          const response = await fetch(`/${file}`);
          if (response.ok) {
            const content = await response.text();
            zip.file(file, content);
          }
        } catch (error) {
          console.warn(`Impossible de charger ${file}:`, error);
        }
      }

      // Ajouter un fichier README avec les instructions
      const readmeContent = `# Build Statique - Boucherie Artisanale

## Contenu du package

Ce package contient les fichiers statiques de votre site web :

- **content/**: Fichiers JSON de contenu éditable
- **public/**: Assets statiques (images, fonts, etc.)

## Déploiement

1. Extrayez ce fichier ZIP
2. Uploadez le contenu sur votre hébergeur web
3. Votre site sera accessible immédiatement

## Notes

- Build généré le: ${new Date().toLocaleString("fr-FR")}
- Mode: Client-side build
- Version: ${new Date().toISOString().split("T")[0]}

Pour un build complet avec toutes les pages HTML générées, 
utilisez le build côté serveur via l'API.
`;

      zip.file("README.md", readmeContent);

      // Générer le ZIP
      const content = await zip.generateAsync({ type: "blob" });

      // Créer le téléchargement
      const url = window.URL.createObjectURL(content);
      const a = document.createElement("a");
      a.href = url;
      a.download = `boucherie-content-${new Date().toISOString().split("T")[0]}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      setMessage("Téléchargement terminé !");
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error("Erreur téléchargement client:", error);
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
        onClick={downloadClientSideBuild}
        disabled={isDownloading}
        className={`
          w-full px-6 py-3 rounded-lg font-semibold text-white
          ${
            isDownloading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700 active:bg-green-800"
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
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"
              />
            </svg>
            <span>Télécharger Contenu (Client)</span>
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
        <p className="font-medium">📁 Ce téléchargement inclut :</p>
        <ul className="list-disc list-inside space-y-1 ml-4">
          <li>Fichiers de contenu JSON éditables</li>
          <li>Assets statiques (images, polices)</li>
          <li>Instructions de déploiement</li>
          <li>Compatible avec tout hébergeur statique</li>
        </ul>

        <div className="mt-3 p-2 bg-green-50 border-l-4 border-green-400">
          <p className="text-green-700 text-xs">
            💡 <strong>Mode Client :</strong> Cette version fonctionne
            entièrement côté navigateur et ne nécessite pas de serveur. Idéal
            pour le contenu et les assets.
          </p>
        </div>
      </div>
    </div>
  );
}
