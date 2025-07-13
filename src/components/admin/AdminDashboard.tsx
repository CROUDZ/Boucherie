"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useAdmin } from "@/contexts/AdminContext";
import { ContentFile, ContentField } from "@/types/admin";
import ContentEditor from "./ContentEditor";
import ErrorBoundary from "./ErrorBoundary";
import NotificationManager from "./NotificationManager";
import DownloadBuildButton from "./DownloadBuildButton";
import SmartBuildDownload from "./SmartBuildDownload";
import BuildManager from "./BuildManager";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const {
    isLoading,
    setIsLoading,
    currentFile,
    setCurrentFile,
    addNotification,
    lastSaved,
    hasUnsavedChanges,
    previewMode,
    setPreviewMode,
  } = useAdmin();

  const [contentFiles, setContentFiles] = useState<ContentFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<ContentFile | null>(null);

  useEffect(() => {
    loadContentFiles();
  }, []);

  const loadContentFiles = useCallback(async () => {
    setIsLoading(true);
    try {
      const files = [
        "home.json",
        "about.json",
        "products.json",
        "contact.json",
      ];
      const contentFiles: ContentFile[] = [];

      for (const filename of files) {
        try {
          const response = await fetch(`/api/content/${filename}`);
          if (response.ok) {
            const content = await response.json();
            const fields = Object.entries(content).map(([key, value]) => ({
              key,
              value: String(value),
              type: getFieldType(key, String(value)),
              label: formatLabel(key),
              required: isRequiredField(key),
              validation: getFieldValidation(key),
              placeholder: getFieldPlaceholder(key),
              description: getFieldDescription(key),
            }));

            contentFiles.push({
              filename,
              fields,
              lastModified: new Date(),
              hasUnsavedChanges: false,
            });
          }
        } catch (error) {
          console.error(`Erreur lors du chargement de ${filename}:`, error);
          addNotification({
            type: "error",
            title: "Erreur de chargement",
            message: `Impossible de charger le fichier ${filename}`,
          });
        }
      }

      setContentFiles(contentFiles);
      addNotification({
        type: "success",
        title: "Chargement terminé",
        message: `${contentFiles.length} fichiers chargés avec succès`,
      });
    } catch (error) {
      console.error("Erreur lors du chargement des fichiers:", error);
      addNotification({
        type: "error",
        title: "Erreur de chargement",
        message: "Une erreur est survenue lors du chargement des fichiers",
      });
    } finally {
      setIsLoading(false);
    }
  }, [setIsLoading, addNotification]);

  const getFieldType = (key: string, value: string): ContentField["type"] => {
    if (
      key.toLowerCase().includes("image") ||
      key.toLowerCase().includes("photo") ||
      key.toLowerCase().includes("img") ||
      (value.startsWith("/") &&
        (value.includes(".jpg") ||
          value.includes(".png") ||
          value.includes(".webp") ||
          value.includes(".jpeg")))
    ) {
      return "image";
    }
    if (key.toLowerCase().includes("email")) {
      return "text";
    }
    if (
      key.toLowerCase().includes("phone") ||
      key.toLowerCase().includes("tel")
    ) {
      return "text";
    }
    if (
      value.length > 100 ||
      key.toLowerCase().includes("description") ||
      key.toLowerCase().includes("content")
    ) {
      return "textarea";
    }
    return "text";
  };

  const isRequiredField = (key: string): boolean => {
    const requiredFields = ["heroTitle", "title", "name", "email"];
    return requiredFields.some((field) =>
      key.toLowerCase().includes(field.toLowerCase()),
    );
  };

  const getFieldValidation = (key: string) => {
    if (key.toLowerCase().includes("email")) {
      return {
        pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$",
        message: "Veuillez entrer une adresse email valide",
      };
    }
    if (
      key.toLowerCase().includes("phone") ||
      key.toLowerCase().includes("tel")
    ) {
      return {
        pattern: "^[0-9\\s\\-\\+\\(\\)]+$",
        message: "Veuillez entrer un numéro de téléphone valide",
      };
    }
    if (key.toLowerCase().includes("title")) {
      return {
        min: 3,
        max: 100,
        message: "Le titre doit contenir entre 3 et 100 caractères",
      };
    }
    if (key.toLowerCase().includes("description")) {
      return {
        min: 10,
        max: 500,
        message: "La description doit contenir entre 10 et 500 caractères",
      };
    }
    return undefined;
  };

  const getFieldPlaceholder = (key: string): string => {
    if (key.toLowerCase().includes("title")) return "Entrez un titre...";
    if (key.toLowerCase().includes("description"))
      return "Entrez une description...";
    if (key.toLowerCase().includes("email")) return "exemple@email.com";
    if (key.toLowerCase().includes("phone")) return "+33 1 23 45 67 89";
    if (key.toLowerCase().includes("button")) return "Texte du bouton";
    return `Entrez ${formatLabel(key).toLowerCase()}...`;
  };

  const getFieldDescription = (key: string): string => {
    if (key.toLowerCase().includes("hero"))
      return "Texte affiché dans la section principale de la page d'accueil";
    if (key.toLowerCase().includes("button"))
      return "Texte qui apparaîtra sur le bouton";
    if (key.toLowerCase().includes("description"))
      return "Description détaillée qui sera affichée aux visiteurs";
    return "";
  };

  const formatLabel = (key: string): string => {
    return key
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  };

  const handleFileSelect = useCallback(
    (file: ContentFile) => {
      if (hasUnsavedChanges) {
        if (
          !confirm(
            "Vous avez des modifications non sauvegardées. Voulez-vous vraiment changer de fichier ?",
          )
        ) {
          return;
        }
      }
      setSelectedFile(file);
      setCurrentFile(file.filename);
    },
    [hasUnsavedChanges, setCurrentFile],
  );

  const handleSaveSuccess = useCallback(() => {
    loadContentFiles();
    addNotification({
      type: "success",
      title: "Sauvegarde réussie",
      message: "Vos modifications ont été enregistrées avec succès",
    });
  }, [loadContentFiles, addNotification]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <NotificationManager />
      <div className="min-h-screen bg-gray-50">
        {/* Header amélioré */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <div className="flex items-center space-x-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    Administration
                  </h1>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span>Connecté: {user?.email}</span>
                    {lastSaved && (
                      <span>
                        • Dernière sauvegarde: {lastSaved.toLocaleTimeString()}
                      </span>
                    )}
                    {hasUnsavedChanges && (
                      <span className="text-amber-600 font-medium">
                        • Modifications non sauvegardées
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                {/* Toggle Preview Mode */}
                <button
                  onClick={() => setPreviewMode(!previewMode)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    previewMode
                      ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {previewMode ? "Mode Edition" : "Mode Aperçu"}
                </button>

                {/* Auto-save supprimé - sauvegarde manuelle uniquement */}

                {/* Logout Button */}
                <button
                  onClick={logout}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                >
                  Se déconnecter
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar améliorée */}
            <div className="lg:col-span-1">
              <div className="bg-white shadow-sm rounded-lg border">
                <div className="p-6 border-b">
                  <h2 className="text-lg font-medium text-gray-900">
                    Fichiers de contenu
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {contentFiles.length} fichier
                    {contentFiles.length > 1 ? "s" : ""} disponible
                    {contentFiles.length > 1 ? "s" : ""}
                  </p>
                </div>
                <nav className="p-4 space-y-2">
                  {contentFiles.map((file) => (
                    <button
                      key={file.filename}
                      onClick={() => handleFileSelect(file)}
                      className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                        selectedFile?.filename === file.filename
                          ? "bg-red-50 text-red-700 border border-red-200"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 border border-transparent hover:border-gray-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{file.filename.replace(".json", "")}</span>
                        {file.hasUnsavedChanges && (
                          <span className="w-2 h-2 bg-amber-400 rounded-full"></span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {file.fields.length} champ
                        {file.fields.length > 1 ? "s" : ""}
                      </div>
                    </button>
                  ))}
                </nav>

                {/* Section Déploiement avec nouveau système */}
                <div className="border-t p-4">
                  <BuildManager />
                </div>
              </div>
            </div>

            {/* Zone d'édition principale */}
            <div className="lg:col-span-3">
              <ErrorBoundary>
                {selectedFile ? (
                  <ContentEditor
                    file={selectedFile}
                    onSave={handleSaveSuccess}
                  />
                ) : (
                  <div className="bg-white shadow-sm rounded-lg border p-8">
                    <div className="text-center">
                      <svg
                        className="mx-auto h-12 w-12 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      <h3 className="mt-4 text-lg font-medium text-gray-900">
                        Sélectionnez un fichier
                      </h3>
                      <p className="mt-2 text-sm text-gray-500">
                        Choisissez un fichier de contenu dans la sidebar pour
                        commencer l'édition.
                      </p>
                      <div className="mt-6">
                        <p className="text-xs text-gray-400">
                          💡 Astuce: Utilisez l'auto-sauvegarde pour éviter de
                          perdre vos modifications
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </ErrorBoundary>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
