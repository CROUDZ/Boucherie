"use client";

import { useState, useEffect, useCallback } from "react";
import { ContentField, ContentFile, ValidationError } from "@/types/admin";
import { useAdmin } from "@/contexts/AdminContext";
import { useValidation } from "@/hooks/useValidation";
import Image from "next/image";

interface ContentEditorProps {
  file: ContentFile;
  onSave?: () => void;
}

export default function ContentEditor({ file, onSave }: ContentEditorProps) {
  const {
    isSaving,
    setIsSaving,
    setHasUnsavedChanges,
    setLastSaved,
    addNotification,
  } = useAdmin();

  const { validateFields } = useValidation();
  const [fields, setFields] = useState<ContentField[]>(file.fields);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>(
    [],
  );
  const [isDirty, setIsDirty] = useState(false);

  // Auto-save functionality - Supprimé car on veut seulement la sauvegarde manuelle
  // const handleAutoSave = useCallback(async (fieldsToSave: ContentField[]) => {
  //   await handleSave(fieldsToSave, true);
  // }, []);

  // const { scheduleAutoSave, cancelAutoSave } = useAutoSave({
  //   delay: 3000,
  //   onSave: handleAutoSave,
  //   enabled: false // Désactivé - sauvegarde manuelle uniquement
  // });

  useEffect(() => {
    setFields(file.fields);
    setIsDirty(false);
    setValidationErrors([]);
    setHasUnsavedChanges(false);
    // Auto-save supprimé - sauvegarde manuelle uniquement
  }, [file, setHasUnsavedChanges]);

  // Suppression des effets auto-save - sauvegarde manuelle uniquement
  // useEffect(() => {
  //   if (isDirty && autoSave) {
  //     scheduleAutoSave(fields);
  //   } else if (!autoSave && isDirty) {
  //     cancelAutoSave();
  //   }
  // }, [fields, isDirty, autoSave, scheduleAutoSave, cancelAutoSave]);

  // useEffect(() => {
  //   if (!autoSave) {
  //     cancelAutoSave();
  //   } else if (autoSave && isDirty) {
  //     scheduleAutoSave(fields);
  //   }
  // }, [autoSave, isDirty, fields, scheduleAutoSave, cancelAutoSave]);

  const updateField = useCallback(
    (key: string, value: string) => {
      setFields((prev) => {
        const newFields = prev.map((field) =>
          field.key === key ? { ...field, value } : field,
        );

        // Validate the specific field
        const errors = validateFields(newFields);
        setValidationErrors(errors);

        if (!isDirty) {
          setIsDirty(true);
          setHasUnsavedChanges(true);
        }

        return newFields;
      });
    },
    [isDirty, setHasUnsavedChanges, validateFields],
  );

  const handleImageUpload = useCallback(
    async (key: string, event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        addNotification({
          type: "error",
          title: "Fichier trop volumineux",
          message: "La taille du fichier ne doit pas dépasser 5MB",
        });
        return;
      }

      // Validate file type
      if (!file.type.startsWith("image/")) {
        addNotification({
          type: "error",
          title: "Type de fichier invalide",
          message: "Seuls les fichiers image sont acceptés",
        });
        return;
      }

      try {
        addNotification({
          type: "info",
          title: "Upload en cours",
          message: "Téléchargement de l'image...",
          autoClose: true,
          duration: 2000,
        });

        // Upload via API
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/upload-image", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Erreur lors de l'upload");
        }

        const result = await response.json();
        updateField(key, result.imageUrl);

        addNotification({
          type: "success",
          title: "Image téléchargée",
          message: "L'image a été téléchargée avec succès",
          autoClose: true,
          duration: 3000,
        });
      } catch (error) {
        console.error("Erreur lors de l'upload:", error);
        addNotification({
          type: "error",
          title: "Erreur de téléchargement",
          message:
            error instanceof Error
              ? error.message
              : "Une erreur est survenue lors du téléchargement de l'image",
        });
      }
    },
    [updateField, addNotification],
  );

  const handleSave = useCallback(
    async (fieldsToSave?: ContentField[], isAutoSave = false) => {
      const currentFields = fieldsToSave || fields;

      // Validate all fields before saving
      const errors = validateFields(currentFields);
      if (errors.length > 0) {
        setValidationErrors(errors);
        if (!isAutoSave) {
          addNotification({
            type: "error",
            title: "Erreurs de validation",
            message: `${errors.length} erreur${errors.length > 1 ? "s" : ""} de validation détectée${errors.length > 1 ? "s" : ""}`,
          });
        }
        return;
      }

      setIsSaving(true);
      setValidationErrors([]);

      try {
        // Sauvegarder chaque champ via l'API
        for (const field of currentFields) {
          const response = await fetch("/api/save-content", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              file: file.filename.replace(".json", ""),
              field: field.key,
              value: field.value,
            }),
          });

          const result = await response.json();
          if (!result.success) {
            throw new Error(result.message || "Erreur lors de la sauvegarde");
          }
        }

        const now = new Date();
        setLastSaved(now);
        setIsDirty(false);
        setHasUnsavedChanges(false);

        if (!isAutoSave) {
          addNotification({
            type: "success",
            title: "Sauvegarde réussie",
            message: "Vos modifications ont été enregistrées avec succès",
          });
          onSave?.();
        }
      } catch (error) {
        console.error("Erreur lors de la sauvegarde:", error);
        addNotification({
          type: "error",
          title: "Erreur de sauvegarde",
          message: `Erreur lors de la sauvegarde: ${error instanceof Error ? error.message : "Erreur inconnue"}`,
        });
      } finally {
        setIsSaving(false);
      }
    },
    [
      fields,
      validateFields,
      setIsSaving,
      setLastSaved,
      setHasUnsavedChanges,
      addNotification,
      file.filename,
      onSave,
    ],
  );

  const getFieldError = useCallback(
    (fieldKey: string): string | undefined => {
      return validationErrors.find((error) => error.field === fieldKey)
        ?.message;
    },
    [validationErrors],
  );

  const renderField = useCallback(
    (field: ContentField) => {
      const error = getFieldError(field.key);
      const baseInputClasses = `mt-1 block w-full rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm transition-colors ${
        error
          ? "border-red-300 bg-red-50"
          : "border-gray-300 hover:border-gray-400 focus:border-red-500"
      }`;

      return (
        <div key={field.key} className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-gray-700">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            {field.validation && (
              <span className="text-xs text-gray-500">
                {field.validation.min &&
                  field.validation.max &&
                  `${field.validation.min}-${field.validation.max} caractères`}
              </span>
            )}
          </div>

          {field.description && (
            <p className="text-xs text-gray-500">{field.description}</p>
          )}

          {field.type === "text" && (
            <input
              type="text"
              value={field.value}
              onChange={(e) => updateField(field.key, e.target.value)}
              placeholder={field.placeholder}
              className={`${baseInputClasses} px-3 py-2`}
            />
          )}

          {field.type === "textarea" && (
            <textarea
              value={field.value}
              onChange={(e) => updateField(field.key, e.target.value)}
              placeholder={field.placeholder}
              rows={4}
              className={`${baseInputClasses} px-3 py-2 resize-vertical`}
            />
          )}

          {field.type === "image" && (
            <div className="space-y-3">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(field.key, e)}
                className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100 cursor-pointer"
              />
              {field.value && (
                <div className="relative">
                  <Image
                    src={field.value}
                    alt={field.label}
                    width={200}
                    height={150}
                    className="rounded-lg border shadow-sm object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => updateField(field.key, "")}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                    title="Supprimer l'image"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          )}

          {error && (
            <p className="text-sm text-red-600 flex items-center mt-1">
              <svg
                className="w-4 h-4 mr-1"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              {error}
            </p>
          )}
        </div>
      );
    },
    [getFieldError, updateField, handleImageUpload],
  );

  return (
    <div className="bg-white shadow-sm rounded-lg border">
      {/* Header */}
      <div className="px-6 py-4 border-b bg-gray-50 rounded-t-lg">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-900">
              {file.filename.replace(".json", "")}
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              {fields.length} champ{fields.length > 1 ? "s" : ""} •
              {isDirty ? " Modifications en cours" : " Aucune modification"}
            </p>
          </div>

          {validationErrors.length > 0 && (
            <div className="flex items-center text-red-600">
              <svg
                className="w-5 h-5 mr-2"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="text-sm font-medium">
                {validationErrors.length} erreur
                {validationErrors.length > 1 ? "s" : ""}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Form Content */}
      <div className="p-6">
        <div className="space-y-6">{fields.map(renderField)}</div>

        {/* Actions */}
        <div className="mt-8 flex items-center justify-between pt-6 border-t">
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            {/* Auto-sauvegarde supprimée - sauvegarde manuelle uniquement */}
            <div className="flex items-center">
              <div className="w-2 h-2 bg-blue-400 rounded-full mr-2"></div>
              Sauvegarde manuelle uniquement
            </div>
            {isSaving && (
              <div className="flex items-center">
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-500"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Sauvegarde en cours...
              </div>
            )}
          </div>

          <button
            onClick={() => handleSave()}
            disabled={isSaving || validationErrors.length > 0}
            className={`inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm transition-all duration-200 ${
              isSaving || validationErrors.length > 0
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "text-white bg-red-600 hover:bg-red-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            }`}
          >
            {isSaving ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Sauvegarde...
              </>
            ) : (
              <>
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                Enregistrer
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
