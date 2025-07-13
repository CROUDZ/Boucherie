"use client";

import React, { useState, useEffect } from "react";

interface BuildStatus {
  isReady: boolean;
  lastBuildTime: string | null;
  fileCount: number;
  sizeMB: number;
}

export default function SimpleBuildManager() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [buildStatus, setBuildStatus] = useState<BuildStatus | null>(null);
  const [message, setMessage] = useState<string>("");
  const [error, setError] = useState<string>("");

  // Vérifier que nous sommes en mode admin
  const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
  const isStaticMode = process.env.NEXT_PUBLIC_STATIC_MODE === "true";

  if (!isAdminMode || isStaticMode) {
    return null; // Ne pas afficher en mode statique
  }

  // Vérifier le statut du build au chargement
  useEffect(() => {
    checkBuildStatus();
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
    setMessage("🔨 Génération du build en cours...");

    try {
      const response = await fetch("/api/admin/generate-build", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (data.success) {
        setMessage("✅ Build généré avec succès !");
        await checkBuildStatus(); // Mettre à jour le statut
      } else {
        setError(`❌ Erreur: ${data.message || data.error}`);
      }
    } catch (error) {
      setError("❌ Erreur lors de la génération du build");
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
      setError("❌ Aucun build prêt. Générez d'abord un build.");
      return;
    }

    setIsDownloading(true);
    setError("");
    setMessage("📦 Préparation du téléchargement...");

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

        setMessage("✅ Téléchargement lancé !");
      } else {
        const errorData = await response.json();
        setError(
          `❌ Erreur téléchargement: ${errorData.error || errorData.reason}`,
        );
      }
    } catch (error) {
      setError("❌ Erreur lors du téléchargement");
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
    <div className="fixed bottom-4 right-4 z-50 bg-white border-2 border-blue-300 rounded-lg shadow-lg p-4 min-w-[300px]">
      <h4 className="text-blue-800 font-bold text-sm mb-3 flex items-center">
        🏗️ Build Statique
      </h4>

      {/* Messages */}
      {message && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-3 py-2 rounded text-sm mb-3">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-3 py-2 rounded text-sm mb-3">
          {error}
        </div>
      )}

      {/* Statut du build */}
      {buildStatus && (
        <div className="bg-gray-50 rounded p-2 mb-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Statut:</span>
            <span
              className={`px-2 py-1 rounded text-xs ${
                buildStatus.isReady
                  ? "bg-green-100 text-green-800"
                  : "bg-orange-100 text-orange-800"
              }`}
            >
              {buildStatus.isReady ? "✅ Prêt" : "⏳ Non disponible"}
            </span>
          </div>
          {buildStatus.lastBuildTime && (
            <p className="text-gray-500 mt-1">
              Dernier:{" "}
              {new Date(buildStatus.lastBuildTime).toLocaleString("fr-FR")}
            </p>
          )}
        </div>
      )}

      {/* Boutons d'action */}
      <div className="grid grid-cols-1 gap-2">
        <button
          onClick={generateBuild}
          disabled={isGenerating}
          className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
            isGenerating
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-blue-500 hover:bg-blue-600 text-white"
          }`}
        >
          {isGenerating ? (
            <>
              <span className="animate-spin inline-block w-3 h-3 border border-white border-t-transparent rounded-full mr-2"></span>
              Génération...
            </>
          ) : (
            "🏗️ Générer le build"
          )}
        </button>

        <button
          onClick={downloadBuild}
          disabled={isDownloading || !buildStatus?.isReady}
          className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
            isDownloading || !buildStatus?.isReady
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-green-500 hover:bg-green-600 text-white"
          }`}
          title={!buildStatus?.isReady ? "Générez d'abord un build" : ""}
        >
          {isDownloading ? (
            <>
              <span className="animate-spin inline-block w-3 h-3 border border-white border-t-transparent rounded-full mr-2"></span>
              Téléchargement...
            </>
          ) : (
            "📦 Télécharger le build"
          )}
        </button>
      </div>
    </div>
  );
}
