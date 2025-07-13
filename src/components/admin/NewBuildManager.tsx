"use client";

import React, { useState, useEffect } from "react";

interface BuildStatus {
  isReady: boolean;
  lastBuildTime: string | null;
  fileCount: number;
  sizeMB: number;
}

export default function NewBuildManager() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [buildStatus, setBuildStatus] = useState<BuildStatus | null>(null);
  const [message, setMessage] = useState<string>("");
  const [error, setError] = useState<string>("");

  // Vérifier le statut du build au chargement et périodiquement
  useEffect(() => {
    checkBuildStatus();
    const interval = setInterval(checkBuildStatus, 10000); // Toutes les 10 secondes
    return () => clearInterval(interval);
  }, []);

  const checkBuildStatus = async () => {
    try {
      const response = await fetch("/api/admin/check-download");
      if (response.ok) {
        const data = await response.json();
        setBuildStatus({
          isReady: data.download.ready,
          lastBuildTime: data.build.lastBuildTime,
          fileCount: data.output.fileCount,
          sizeMB: data.output.sizeMB,
        });
      }
    } catch (error) {
      console.error("Erreur vérification build:", error);
    }
  };

  const generateBuild = async () => {
    setIsGenerating(true);
    setError("");
    setMessage("Génération du build en cours...");

    try {
      const response = await fetch("/api/admin/generate-build", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (data.success) {
        setMessage("Build généré avec succès !");
        await checkBuildStatus(); // Mettre à jour le statut
      } else {
        setError(`Erreur: ${data.message || data.error}`);
      }
    } catch (error) {
      setError("Erreur lors de la génération du build");
      console.error("Erreur build:", error);
    } finally {
      setIsGenerating(false);
      // Effacer le message après 5 secondes
      setTimeout(() => {
        setMessage("");
        setError("");
      }, 5000);
    }
  };

  const downloadBuild = async () => {
    if (!buildStatus?.isReady) {
      setError("Aucun build prêt. Générez d'abord un build.");
      return;
    }

    setIsDownloading(true);
    setError("");
    setMessage("Préparation du téléchargement...");

    try {
      const response = await fetch("/api/admin/download-build");

      if (response.ok) {
        // Créer le téléchargement
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;

        // Récupérer le nom du fichier depuis les headers
        const contentDisposition = response.headers.get("Content-Disposition");
        const fileName =
          contentDisposition?.match(/filename="?([^"]+)"?/)?.[1] ||
          "site-statique.zip";

        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        setMessage("Téléchargement lancé !");
      } else {
        const errorData = await response.json();
        setError(
          `Erreur téléchargement: ${errorData.error || errorData.reason}`,
        );
      }
    } catch (error) {
      setError("Erreur lors du téléchargement");
      console.error("Erreur download:", error);
    } finally {
      setIsDownloading(false);
      // Effacer le message après 3 secondes
      setTimeout(() => {
        setMessage("");
        setError("");
      }, 3000);
    }
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200 rounded-lg p-6 mb-6">
      <h3 className="text-blue-800 font-bold text-lg mb-4 flex items-center">
        🏗️ Gestion du Build Statique
      </h3>

      {/* Statut du build */}
      {buildStatus && (
        <div className="bg-white rounded-lg p-4 mb-4 border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium text-gray-700">Statut du build:</span>
            <span
              className={`px-2 py-1 rounded text-sm ${
                buildStatus.isReady
                  ? "bg-green-100 text-green-800"
                  : "bg-orange-100 text-orange-800"
              }`}
            >
              {buildStatus.isReady ? "✅ Prêt" : "⏳ Non disponible"}
            </span>
          </div>
          {buildStatus.lastBuildTime && (
            <p className="text-sm text-gray-600">
              Dernier build:{" "}
              {new Date(buildStatus.lastBuildTime).toLocaleString("fr-FR")}
            </p>
          )}
          {buildStatus.isReady && (
            <p className="text-sm text-gray-600">
              {buildStatus.fileCount} fichiers • {buildStatus.sizeMB} MB
            </p>
          )}
        </div>
      )}

      {/* Messages */}
      {message && (
        <div className="bg-green-100 border border-green-300 text-green-800 px-4 py-2 rounded mb-4">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-300 text-red-800 px-4 py-2 rounded mb-4">
          {error}
        </div>
      )}

      {/* Boutons d'action */}
      <div className="flex gap-3">
        <button
          onClick={generateBuild}
          disabled={isGenerating}
          className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors ${
            isGenerating
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-blue-500 hover:bg-blue-600 text-white"
          }`}
        >
          {isGenerating ? (
            <>
              <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></span>
              Génération en cours...
            </>
          ) : (
            "🏗️ Générer le build statique"
          )}
        </button>

        <button
          onClick={downloadBuild}
          disabled={isDownloading || !buildStatus?.isReady}
          className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors ${
            isDownloading || !buildStatus?.isReady
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-green-500 hover:bg-green-600 text-white"
          }`}
          title={!buildStatus?.isReady ? "Générez d'abord un build" : ""}
        >
          {isDownloading ? (
            <>
              <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></span>
              Téléchargement...
            </>
          ) : (
            "📦 Télécharger le build"
          )}
        </button>
      </div>

      <div className="mt-4 text-sm text-gray-600 bg-gray-50 rounded p-3">
        <strong>💡 Instructions:</strong>
        <br />
        1. <strong>Générer</strong>: Crée un build statique dans le dossier /out
        <br />
        2. <strong>Télécharger</strong>: Crée un ZIP prêt à être déployé sur
        Netlify, GitHub Pages, etc.
      </div>
    </div>
  );
}
