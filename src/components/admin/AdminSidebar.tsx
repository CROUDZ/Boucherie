"use client";

import React from "react";
import { FiSettings, FiEye, FiUser, FiLogOut } from "react-icons/fi";
import { useAdmin } from "@/contexts/AdminContext";
import { useAuth } from "@/hooks/useAuth";
import { FEATURES } from "@/lib/app-config";
import CompactBuildManager from "./CompactBuildManager";

export default function AdminSidebar() {
  const {
    previewMode,
    setPreviewMode,
    isSaving,
    hasUnsavedChanges,
    lastSaved,
  } = useAdmin();

  const { isAuthenticated, user, logout } = useAuth();

  if (!isAuthenticated || !FEATURES.ADMIN_ENABLED) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50">
      <div className="bg-white/95 backdrop-blur-lg border border-gray-200 rounded-2xl shadow-2xl w-80 overflow-hidden">
        {/* En-tête */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg">Admin Panel</h3>
              <p className="text-blue-100 text-sm">Gestion du contenu</p>
            </div>
            <div className="flex items-center gap-2">
              <FiUser className="text-blue-200" />
              <span className="text-sm font-medium">
                {user?.user_metadata?.full_name || "Admin"}
              </span>
            </div>
          </div>
        </div>

        {/* Contenu principal */}
        <div className="p-6 space-y-6">
          {/* Mode aperçu */}
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-800 flex items-center gap-2">
              <FiEye className="text-blue-600" />
              Mode d'affichage
            </h4>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setPreviewMode(false)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  !previewMode
                    ? "bg-blue-600 text-white shadow-md"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Édition
              </button>
              <button
                onClick={() => setPreviewMode(true)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  previewMode
                    ? "bg-blue-600 text-white shadow-md"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Aperçu
              </button>
            </div>
          </div>

          {/* Statut de sauvegarde */}
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-800 flex items-center gap-2">
              <FiSettings className="text-green-600" />
              Statut du contenu
            </h4>

            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center justify-between">
                {isSaving && (
                  <>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                      <span className="text-blue-600 font-medium text-sm">
                        Sauvegarde...
                      </span>
                    </div>
                  </>
                )}
                {hasUnsavedChanges && !isSaving && (
                  <>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></div>
                      <span className="text-amber-600 font-medium text-sm">
                        Modifications non sauvées
                      </span>
                    </div>
                  </>
                )}
                {lastSaved && !hasUnsavedChanges && !isSaving && (
                  <>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span className="text-green-600 font-medium text-sm">
                        À jour
                      </span>
                    </div>
                  </>
                )}
              </div>
              {lastSaved && !isSaving && (
                <div className="text-gray-500 text-xs mt-2">
                  Dernière sauvegarde: {lastSaved.toLocaleTimeString()}
                </div>
              )}
            </div>
          </div>

          {/* Nouveau système de build */}
          {FEATURES.ADMIN_ENABLED && (
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                <span className="text-lg">📦</span>
                Build & Téléchargement
              </h4>

              <CompactBuildManager />
            </div>
          )}

          {/* Actions */}
          <div className="pt-4 border-t border-gray-200">
            <button
              onClick={() => logout()}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
            >
              <FiLogOut />
              <span>Se déconnecter</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
