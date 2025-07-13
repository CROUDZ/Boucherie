"use client";

import React, { useState, useEffect } from "react";
import { FiDownload, FiPackage, FiRefreshCw } from "react-icons/fi";

interface BuildStatus {
  isReady: boolean;
  lastBuildTime: string | null;
  fileCount: number;
  sizeMB: number;
}

export default function CompactBuildManager() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [buildStatus, setBuildStatus] = useState<BuildStatus | null>(null);
  const [message, setMessage] = useState<string>("");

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
    setMessage("Génération...");

    try {
      const response = await fetch("/api/admin/generate-build", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (data.success) {
        setMessage("Build généré !");
        await checkBuildStatus();
      } else {
        setMessage(`Erreur: ${data.error}`);
      }
    } catch (error) {
      setMessage("Erreur de génération");
      console.error("Erreur build:", error);
    } finally {
      setIsGenerating(false);
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const downloadBuild = async () => {
    if (!buildStatus?.isReady) {
      setMessage("Générez d'abord un build");
      return;
    }

    setIsDownloading(true);

    try {
      const response = await fetch("/api/admin/download-build");

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "site-statique.zip";
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        setMessage("Téléchargement lancé !");
      } else {
        const errorData = await response.json();
        setMessage(`Erreur: ${errorData.error}`);
      }
    } catch (error) {
      setMessage("Erreur de téléchargement");
      console.error("Erreur download:", error);
    } finally {
      setIsDownloading(false);
      setTimeout(() => setMessage(""), 3000);
    }
  };

  return (
    <div className="space-y-3">
      {/* Statut */}
      {buildStatus && (
        <div className="text-sm">
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Build:</span>
            <span
              className={`px-2 py-1 rounded text-xs ${
                buildStatus.isReady
                  ? "bg-green-100 text-green-800"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {buildStatus.isReady ? "Prêt" : "Indisponible"}
            </span>
          </div>
          {buildStatus.isReady && (
            <div className="text-xs text-gray-500 mt-1">
              {buildStatus.fileCount} fichiers • {buildStatus.sizeMB} MB
            </div>
          )}
        </div>
      )}

      {/* Message */}
      {message && (
        <div className="text-xs p-2 bg-blue-50 text-blue-700 rounded">
          {message}
        </div>
      )}

      {/* Boutons */}
      <div className="grid grid-cols-1 gap-2">
        <button
          onClick={generateBuild}
          disabled={isGenerating}
          className={`flex items-center justify-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
            isGenerating
              ? "bg-gray-100 text-gray-500 cursor-not-allowed"
              : "bg-blue-50 text-blue-700 hover:bg-blue-100"
          }`}
        >
          {isGenerating ? (
            <>
              <FiRefreshCw className="animate-spin" />
              <span>Génération...</span>
            </>
          ) : (
            <>
              <FiPackage />
              <span>Générer build</span>
            </>
          )}
        </button>

        <button
          onClick={downloadBuild}
          disabled={isDownloading || !buildStatus?.isReady}
          className={`flex items-center justify-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
            isDownloading || !buildStatus?.isReady
              ? "bg-gray-100 text-gray-500 cursor-not-allowed"
              : "bg-green-50 text-green-700 hover:bg-green-100"
          }`}
        >
          {isDownloading ? (
            <>
              <FiRefreshCw className="animate-spin" />
              <span>Téléchargement...</span>
            </>
          ) : (
            <>
              <FiDownload />
              <span>Télécharger ZIP</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
