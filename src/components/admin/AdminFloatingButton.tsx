"use client";

import React from "react";
import { useAdmin } from "@/contexts/AdminContext";
import { useAuth } from "@/hooks/useAuth";

export default function AdminFloatingButton() {
  const {
    previewMode,
    setPreviewMode,
    isSaving,
    hasUnsavedChanges,
    lastSaved,
  } = useAdmin();
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return null;
  }

  const togglePreviewMode = () => {
    const newPreviewMode = !previewMode;
    setPreviewMode(newPreviewMode);

    if (newPreviewMode) {
      // Activer le mode aperçu - masquer les contrôles d'édition
      document.body.classList.add("admin-preview-mode");
    } else {
      // Désactiver le mode aperçu - afficher les contrôles d'édition
      document.body.classList.remove("admin-preview-mode");
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
      {/* Bouton principal de prévisualisation */}
      <button
        onClick={togglePreviewMode}
        className={`
          px-4 py-3 rounded-lg font-medium text-sm shadow-lg transition-all duration-200 flex items-center gap-2
          ${
            previewMode
              ? "bg-purple-600 hover:bg-purple-700 text-white"
              : "bg-white hover:bg-gray-50 text-gray-800 border border-gray-200"
          }
        `}
        title={previewMode ? "Retour au mode édition" : "Mode aperçu"}
      >
        {previewMode ? (
          <>
            <span>✏️</span>
            <span>Éditer</span>
          </>
        ) : (
          <>
            <span>👁️</span>
            <span>Aperçu</span>
          </>
        )}
      </button>

      {/* Indicateur de sauvegarde */}
      {isSaving && (
        <div className="bg-blue-600 text-white px-3 py-2 rounded-lg text-xs shadow-lg flex items-center gap-2">
          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          <span>Sauvegarde...</span>
        </div>
      )}

      {/* Indicateur de modifications non sauvegardées */}
      {hasUnsavedChanges && !isSaving && (
        <div className="bg-amber-600 text-white px-3 py-2 rounded-lg text-xs shadow-lg flex items-center gap-2">
          <div className="w-2 h-2 bg-amber-300 rounded-full animate-pulse"></div>
          <span>Non sauvé</span>
        </div>
      )}

      {/* Indicateur de dernière sauvegarde */}
      {lastSaved && !hasUnsavedChanges && !isSaving && (
        <div className="bg-green-600 text-white px-3 py-2 rounded-lg text-xs shadow-lg flex items-center gap-2">
          <div className="w-2 h-2 bg-green-300 rounded-full"></div>
          <span>Sauvé {lastSaved.toLocaleTimeString()}</span>
        </div>
      )}

      {/* Indicateur de mode admin */}
      {!previewMode && (
        <div className="bg-red-600 text-white px-3 py-2 rounded-lg text-xs shadow-lg flex items-center gap-2">
          <div className="w-2 h-2 bg-red-300 rounded-full animate-pulse"></div>
          <span>Mode Admin</span>
        </div>
      )}
    </div>
  );
}
