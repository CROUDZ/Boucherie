"use client";

import React, { useState, useRef, useEffect } from "react";
import { useAdmin } from "@/contexts/AdminContext";
import { useAuth } from "@/hooks/useAuth";
import BuildProgressModal from "../utils/BuildProgressModal";
import { vercelContentManager } from "@/lib/vercel-content-manager";

export default function AdminMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [showBuildModal, setShowBuildModal] = useState(false);
  const [isBuilding, setIsBuilding] = useState(false);
  const [buildTemporaryChanges, setBuildTemporaryChanges] = useState<
    Record<string, Record<string, any>>
  >({});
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

  const handleBuildDownload = () => {
    // Préparer les changements temporaires pour le build
    const temporaryChanges: Record<string, Record<string, any>> = {};

    // Convertir les changements du gestionnaire Vercel au format attendu par l'API
    for (const [key, change] of vercelContentManager.getAllChanges()) {
      const { file, field, value } = change;
      if (!temporaryChanges[file]) {
        temporaryChanges[file] = {};
      }
      temporaryChanges[file][field] = value;
    }

    console.log(
      "📝 Changements temporaires à inclure dans le build:",
      temporaryChanges,
    );

    setBuildTemporaryChanges(temporaryChanges);
    setIsBuilding(true);
    setShowBuildModal(true);
    setIsOpen(false);
  };

  const handleBuildComplete = (blob: Blob, filename: string) => {
    // Créer et déclencher le téléchargement
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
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

    setIsBuilding(false);
    setShowBuildModal(false);
  };

  const handleBuildError = (error: string) => {
    addNotification({
      type: "error",
      title: "Erreur de build",
      message: error,
    });

    setIsBuilding(false);
    setShowBuildModal(false);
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
    <>
      <div className="fixed top-4 right-4 z-50" ref={menuRef}>
        {/* Bouton principal du menu */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`
            group relative overflow-hidden flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm 
            shadow-xl transition-all duration-300 border backdrop-blur-md
            ${
              isOpen
                ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-indigo-500 shadow-indigo-500/25"
                : "bg-white/90 hover:bg-white text-gray-800 border-gray-200/50 hover:shadow-2xl hover:border-indigo-200"
            }
          `}
          title="Menu Admin"
        >
          {/* Effet de lueur animé */}
          <div
            className={`
            absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300
            bg-gradient-to-r from-indigo-500/10 to-purple-500/10
          `}
          ></div>

          <div className="relative flex items-center gap-3">
            <div
              className={`
              flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-300
              ${isOpen ? "bg-white/20" : "bg-gradient-to-br from-indigo-500 to-purple-600 text-white"}
            `}
            >
              <span className="text-sm font-bold">{status.icon}</span>
            </div>

            <div className="hidden sm:block">
              <div
                className={`font-semibold ${isOpen ? "text-white" : status.color}`}
              >
                {status.text}
              </div>
              <div
                className={`text-xs ${isOpen ? "text-indigo-100" : "text-gray-500"}`}
              >
                Mode Administration
              </div>
            </div>

            <svg
              className={`w-4 h-4 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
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
          </div>
        </button>

        {/* Menu déroulant */}
        {isOpen && (
          <div className="absolute top-full right-0 mt-3 w-80 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200/50 overflow-hidden z-50 animate-in slide-in-from-top-2 duration-300">
            {/* Header du menu */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <span className="text-lg">⚙️</span>
                Panneau d'Administration
              </h3>
              <p className="text-xs text-gray-600 mt-1">
                Gérez votre site en temps réel
              </p>
            </div>

            <div className="p-2">
              {/* Mode aperçu */}
              <button
                onClick={togglePreviewMode}
                className={`
                  w-full px-4 py-4 text-left rounded-xl transition-all duration-200 flex items-center gap-4 group
                  ${
                    previewMode
                      ? "bg-gradient-to-r from-purple-50 to-indigo-50 text-purple-700 border border-purple-200"
                      : "hover:bg-gray-50 text-gray-700 border border-transparent"
                  }
                `}
              >
                <div
                  className={`
                  flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200
                  ${
                    previewMode
                      ? "bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-lg"
                      : "bg-gray-100 group-hover:bg-indigo-100 text-gray-600 group-hover:text-indigo-600"
                  }
                `}
                >
                  <span className="text-xl">{previewMode ? "✏️" : "👁️"}</span>
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-base">
                    {previewMode ? "Mode Édition" : "Mode Aperçu"}
                  </div>
                  <div className="text-sm opacity-75 mt-1">
                    {previewMode
                      ? "Retour aux contrôles d'édition"
                      : "Masquer les contrôles d'édition"}
                  </div>
                </div>
                <svg
                  className="w-5 h-5 opacity-50"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>

              {/* Séparateur élégant */}
              <div className="flex items-center gap-4 my-4 px-4">
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
                <span className="text-xs text-gray-400 font-medium">
                  ACTIONS
                </span>
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
              </div>

              {/* Téléchargement du build */}
              <button
                onClick={handleBuildDownload}
                disabled={isBuilding}
                className={`
                  w-full px-4 py-4 text-left rounded-xl transition-all duration-200 flex items-center gap-4 group
                  ${
                    isBuilding
                      ? "bg-blue-50 border border-blue-200 opacity-75 cursor-not-allowed"
                      : "hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 text-gray-700 hover:text-blue-700 border border-transparent hover:border-blue-200"
                  }
                `}
              >
                <div
                  className={`
                  flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200
                  ${
                    isBuilding
                      ? "bg-blue-200 text-blue-600"
                      : "bg-blue-100 group-hover:bg-gradient-to-br group-hover:from-blue-500 group-hover:to-indigo-600 text-blue-600 group-hover:text-white group-hover:shadow-lg"
                  }
                `}
                >
                  {isBuilding ? (
                    <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span className="text-xl">📦</span>
                  )}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-base">
                    {isBuilding
                      ? "Génération en cours..."
                      : "Télécharger Build"}
                  </div>
                  <div className="text-sm opacity-75 mt-1">
                    {isBuilding
                      ? "Veuillez patienter..."
                      : "Générer et télécharger le build de production"}
                  </div>
                </div>
                <svg
                  className="w-5 h-5 opacity-50"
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
              </button>
            </div>

            {/* Informations de statut */}
            <div className="bg-gray-50/80 border-t border-gray-100 px-6 py-4">
              <div className="text-xs text-gray-600 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-700">
                    Statut du contenu
                  </span>
                  <div className="flex items-center gap-2">
                    {isSaving && (
                      <>
                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                        <span className="text-blue-600 font-medium">
                          Sauvegarde...
                        </span>
                      </>
                    )}
                    {hasUnsavedChanges && !isSaving && (
                      <>
                        <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></div>
                        <span className="text-amber-600 font-medium">
                          Modifications non sauvées
                        </span>
                      </>
                    )}
                    {lastSaved && !hasUnsavedChanges && !isSaving && (
                      <>
                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                        <span className="text-green-600 font-medium">
                          À jour
                        </span>
                      </>
                    )}
                  </div>
                </div>
                {lastSaved && !isSaving && (
                  <div className="text-gray-500">
                    Dernière sauvegarde: {lastSaved.toLocaleTimeString()}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal de progression du build */}
      <BuildProgressModal
        isOpen={showBuildModal}
        onClose={() => {
          setShowBuildModal(false);
          setIsBuilding(false);
        }}
        onBuildComplete={handleBuildComplete}
        onBuildError={handleBuildError}
        temporaryChanges={buildTemporaryChanges}
      />
    </>
  );
}
