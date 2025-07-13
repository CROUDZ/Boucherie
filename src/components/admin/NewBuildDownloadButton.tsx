import React, { useState, useEffect } from "react";
import { FiDownload, FiPackage, FiAlertCircle, FiInfo } from "react-icons/fi";
import { FEATURES } from "@/lib/app-config";

interface BuildDownloadButtonProps {
  className?: string;
}

interface BuildInfo {
  success: boolean;
  message: string;
  hasDownload: boolean;
  downloadUrl?: string;
  instruction?: string;
  fileInfo?: {
    size: string;
    lastModified: string;
    sizeBytes: number;
  };
}

export default function BuildDownloadButton({
  className = "",
}: BuildDownloadButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [buildInfo, setBuildInfo] = useState<BuildInfo | null>(null);
  const [error, setError] = useState<string>("");

  // Vérification du mode admin
  if (!FEATURES.ADMIN_ENABLED) {
    return null;
  }

  // Vérifier l'état du build au chargement
  useEffect(() => {
    checkBuildStatus();
  }, []);

  const checkBuildStatus = async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await fetch("/api/admin/check-download");

      // Vérification robuste du content-type
      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("Le serveur a renvoyé un contenu inattendu.");
      }

      const data = await response.json();
      setBuildInfo(data);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erreur lors de la vérification";
      setError(errorMessage);
      console.error("Erreur lors de la vérification du build:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const downloadBuild = async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await fetch("/api/admin/check-download", {
        method: "POST",
      });

      if (!response.ok) {
        const contentType = response.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Erreur lors du téléchargement");
        } else {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }
      }

      // Télécharger le fichier
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "site-boucherie.zip";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      // Mettre à jour le statut
      await checkBuildStatus();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erreur lors du téléchargement";
      setError(errorMessage);
      console.error("Erreur lors du téléchargement:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`bg-white rounded-xl shadow-lg border border-gray-200 p-6 ${className}`}
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
          <FiPackage className="text-green-600 text-lg" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">Build Statique</h3>
          <p className="text-sm text-gray-600">Télécharger le site compilé</p>
        </div>
      </div>

      {/* Status du build */}
      {buildInfo && (
        <div
          className={`p-4 rounded-lg mb-4 ${
            buildInfo.success && buildInfo.hasDownload
              ? "bg-green-50 border border-green-200"
              : "bg-yellow-50 border border-yellow-200"
          }`}
        >
          <div className="flex items-start gap-3">
            {buildInfo.success && buildInfo.hasDownload ? (
              <FiInfo className="text-green-600 mt-0.5 flex-shrink-0" />
            ) : (
              <FiAlertCircle className="text-yellow-600 mt-0.5 flex-shrink-0" />
            )}
            <div className="flex-1">
              <p
                className={`font-medium ${
                  buildInfo.success && buildInfo.hasDownload
                    ? "text-green-800"
                    : "text-yellow-800"
                }`}
              >
                {buildInfo.message}
              </p>

              {buildInfo.fileInfo && (
                <div className="mt-2 text-sm text-green-700">
                  <p>📊 Taille: {buildInfo.fileInfo.size}</p>
                  <p>🕒 Modifié: {buildInfo.fileInfo.lastModified}</p>
                </div>
              )}

              {buildInfo.instruction && (
                <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700 font-mono">
                    {buildInfo.instruction}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Messages d'erreur */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <div className="flex items-start gap-3">
            <FiAlertCircle className="text-red-600 mt-0.5 flex-shrink-0" />
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Instructions pour générer un build */}
      {(!buildInfo || !buildInfo.hasDownload) && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <h4 className="font-medium text-blue-900 mb-2">
            📋 Comment générer un build :
          </h4>
          <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
            <li>Ouvrez un terminal dans le projet</li>
            <li>
              Exécutez :{" "}
              <code className="bg-blue-100 px-2 py-1 rounded font-mono">
                npm run build:static:zip
              </code>
            </li>
            <li>Attendez la fin de la compilation</li>
            <li>Rafraîchissez cette page pour télécharger</li>
          </ol>
        </div>
      )}

      {/* Boutons d'action */}
      <div className="flex gap-3">
        <button
          onClick={checkBuildStatus}
          disabled={isLoading}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 rounded-lg transition-colors"
        >
          <FiInfo className="text-lg" />
          {isLoading ? "Vérification..." : "Vérifier"}
        </button>

        <button
          onClick={downloadBuild}
          disabled={isLoading || !buildInfo?.hasDownload}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
        >
          <FiDownload className="text-lg" />
          {isLoading ? "Téléchargement..." : "Télécharger"}
        </button>
      </div>

      {/* Informations supplémentaires */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-600 text-center">
          ⚠️ Le build doit être généré manuellement via le terminal.
          <br />
          Cette approche évite les erreurs de compilation à chaud.
        </p>
      </div>
    </div>
  );
}
