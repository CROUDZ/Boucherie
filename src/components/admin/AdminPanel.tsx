"use client";

import React from "react";
import EditableField from "./EditableField";
import NewBuildManager from "./NewBuildManager";
import useNewContentEditor from "@/hooks/useNewContentEditor";

interface AdminPanelProps {
  homeContent: Record<string, any>;
}

export default function AdminPanel({ homeContent }: AdminPanelProps) {
  const {
    content,
    updateField,
    isSaving,
    hasUnsavedChanges,
    lastSaved,
    error,
  } = useNewContentEditor({
    fileName: "home.json",
    initialContent: homeContent,
  });

  // Ne s'affiche que en mode admin
  const isAdminMode =
    typeof window !== "undefined" &&
    (window.location.search.includes("admin") ||
      process.env.NEXT_PUBLIC_ADMIN_MODE === "true");

  if (!isAdminMode) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 w-96 bg-white shadow-2xl rounded-lg border-2 border-purple-300 p-4 z-50 max-h-screen overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-purple-800">🎛️ Administration</h2>
        <div className="flex items-center gap-2">
          {isSaving && (
            <span className="text-sm text-blue-600 animate-pulse">
              💾 Sauvegarde...
            </span>
          )}
          {hasUnsavedChanges && !isSaving && (
            <span className="text-sm text-orange-600">
              ⏳ Changements non sauvés
            </span>
          )}
          {lastSaved && !hasUnsavedChanges && (
            <span className="text-sm text-green-600">
              ✅ Sauvé à {lastSaved.toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-300 text-red-800 p-2 rounded mb-4 text-sm">
          ❌ {error}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <h3 className="font-medium text-gray-700 mb-2">
            ✏️ Édition du contenu
          </h3>

          <div className="space-y-3">
            <EditableField
              label="Titre principal"
              value={content.heroTitle || ""}
              onChange={(value) => updateField("heroTitle", value)}
              tag="h1"
              className="text-xl font-bold"
            />

            <EditableField
              label="Sous-titre"
              value={content.heroSubtitle || ""}
              onChange={(value) => updateField("heroSubtitle", value)}
              tag="h2"
              className="text-lg"
            />

            <EditableField
              label="Description"
              value={content.heroDescription || ""}
              onChange={(value) => updateField("heroDescription", value)}
              type="textarea"
              tag="div"
              rows={4}
            />

            <EditableField
              label="Texte du bouton"
              value={content.heroButtonText || ""}
              onChange={(value) => updateField("heroButtonText", value)}
            />
          </div>
        </div>

        <hr className="border-gray-200" />

        <NewBuildManager />
      </div>
    </div>
  );
}
