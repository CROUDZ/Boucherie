"use client";

import React, { useState, useRef, useEffect } from "react";
import { useAdmin } from "@/contexts/AdminContext";
import { useAuth } from "@/hooks/useAuth";

export default function AdminMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [isBuilding, setIsBuilding] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const {
    previewMode,
    setPreviewMode,
    isSaving,
    hasUnsavedChanges,
    lastSaved,
    addNotification,
    setHasUnsavedChanges,
  } = useAdmin();

  const { isAuthenticated } = useAuth();

  // Fermer le menu si on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!isAuthenticated) {
    return null;
  }

  const togglePreviewMode = () => {
    const newPreviewMode = !previewMode;
    setPreviewMode(newPreviewMode);

    if (newPreviewMode) {
      document.body.classList.add("admin-preview-mode");
    } else {
      document.body.classList.remove("admin-preview-mode");
    }
    setIsOpen(false);
  };

  const handleBuildDownload = async () => {
    setIsBuilding(true);
    setIsOpen(false);

    try {
      addNotification({
        type: "info",
        title: "Build en cours",
        message: "Génération du build de production...",
        autoClose: false,
      });

      const response = await fetch("/api/build-download", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        // Augmenter le timeout pour les builds longs
        signal: AbortSignal.timeout(600000), // 10 minutes
      });

      if (!response.ok) {
        let errorMessage = `Erreur HTTP: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.details || errorData.message || errorMessage;
        } catch (e) {
          // Si on ne peut pas parser la réponse JSON, utiliser le message par défaut
        }
        throw new Error(errorMessage);
      }

      // Créer et déclencher le téléchargement
      const blob = await response.blob();

      if (blob.size === 0) {
        throw new Error(
          "Le fichier généré est vide. Vérifiez les logs du serveur.",
        );
      }

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;

      // Récupérer le nom du fichier
      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = `boucherie-build-${new Date().toISOString().slice(0, 16).replace(/[:-]/g, "")}.zip`;
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="(.+)"/);
        if (match) filename = match[1];
      }

      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      // Reset état si il y avait des changements
      if (hasUnsavedChanges) {
        setHasUnsavedChanges(false);
      }

      addNotification({
        type: "success",
        title: "Build téléchargé",
        message: `Le fichier ${filename} a été téléchargé avec succès`,
      });
    } catch (error) {
      console.error("Erreur lors du build/téléchargement:", error);

      let errorMessage =
        "Une erreur est survenue lors de la génération du build";

      if (error instanceof Error) {
        if (error.name === "AbortError") {
          errorMessage =
            "Le build a pris trop de temps (timeout de 10 minutes)";
        } else if (
          error.name === "TypeError" &&
          error.message.includes("fetch")
        ) {
          errorMessage =
            "Connexion interrompue pendant la génération. Le serveur redémarre automatiquement.";
        } else {
          errorMessage = error.message;
        }
      }

      addNotification({
        type: "error",
        title: "Erreur de build",
        message: errorMessage,
      });
    } finally {
      setIsBuilding(false);
    }
  };

  const getStatusInfo = () => {
    if (isSaving) {
      return { text: "Sauvegarde...", color: "text-blue-600", icon: "💾" };
    }
    if (hasUnsavedChanges) {
      return { text: "Non sauvé", color: "text-amber-600", icon: "⚠️" };
    }
    if (lastSaved) {
      return {
        text: `Sauvé ${lastSaved.toLocaleTimeString()}`,
        color: "text-green-600",
        icon: "✅",
      };
    }
    return { text: "Mode Admin", color: "text-red-600", icon: "⚙️" };
  };

  const status = getStatusInfo();

  return (
    <div className="fixed top-4 right-4 z-50" ref={menuRef}>
      {/* Bouton principal du menu */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-sm shadow-lg 
          transition-all duration-200 border backdrop-blur-sm
          ${
            isOpen
              ? "bg-gray-900/95 text-white border-gray-700"
              : "bg-white/95 hover:bg-gray-50/95 text-gray-800 border-gray-200"
          }
        `}
        title="Menu Admin"
      >
        <span className="text-base">{status.icon}</span>
        <span className={`${status.color} hidden sm:inline`}>
          {status.text}
        </span>
        <svg
          className={`w-3 h-3 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {/* Menu déroulant */}
      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-72 bg-white/95 backdrop-blur-md rounded-lg shadow-xl border border-gray-200 py-2 z-50">
          {/* Mode aperçu */}
          <button
            onClick={togglePreviewMode}
            className={`
              w-full px-4 py-3 text-left hover:bg-gray-50/80 transition-colors flex items-center gap-3
              ${previewMode ? "bg-purple-50/80 text-purple-700" : "text-gray-700"}
            `}
          >
            <span className="text-lg">{previewMode ? "✏️" : "👁️"}</span>
            <div className="flex-1">
              <div className="font-medium">
                {previewMode ? "Mode Édition" : "Mode Aperçu"}
              </div>
              <div className="text-xs text-gray-500 mt-0.5">
                {previewMode
                  ? "Retour aux contrôles d'édition"
                  : "Masquer les contrôles d'édition"}
              </div>
            </div>
          </button>

          {/* Séparateur */}
          <div className="border-t border-gray-100 my-2"></div>

          {/* Téléchargement du build */}
          <button
            onClick={handleBuildDownload}
            disabled={isBuilding}
            className="w-full px-4 py-3 text-left hover:bg-blue-50/80 transition-colors flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-lg">📦</span>
            <div className="flex-1">
              <div className="font-medium text-blue-700">
                {isBuilding ? "Génération en cours..." : "Télécharger Build"}
              </div>
              <div className="text-xs text-gray-500 mt-0.5">
                {isBuilding
                  ? "Veuillez patienter..."
                  : "Générer et télécharger le build de production"}
              </div>
            </div>
            {isBuilding && (
              <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            )}
          </button>

          {/* Informations supplémentaires */}
          <div className="border-t border-gray-100 mt-2 pt-2 px-4 py-2">
            <div className="text-xs text-gray-500 space-y-1">
              {hasUnsavedChanges && (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></div>
                  <span>Modifications non sauvegardées</span>
                </div>
              )}
              {lastSaved && !hasUnsavedChanges && (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span>
                    Dernière sauvegarde: {lastSaved.toLocaleTimeString()}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
