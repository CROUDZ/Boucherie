import React, { useState, useEffect } from "react";
import { useAdmin } from "@/contexts/AdminContext";
import { FEATURES } from "@/lib/app-config";

interface EditableFieldProps {
  value: string;
  onSave: (newValue: string) => Promise<boolean>;
  placeholder?: string;
  multiline?: boolean;
  className?: string;
  label?: string;
  saving?: boolean;
}

export default function EditableField({
  value,
  onSave,
  placeholder = "",
  multiline = false,
  className = "",
  label,
  saving = false,
}: EditableFieldProps) {
  // PRIORITÉ ABSOLUE : Si en mode statique, JAMAIS d'édition
  if (!FEATURES.EDITING_ENABLED || !FEATURES.ADMIN_ENABLED) {
    const Component = multiline ? "div" : "span";
    return <Component className={className}>{value}</Component>;
  }

  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const [isSaving, setIsSaving] = useState(false);

  const { previewMode, setHasUnsavedChanges, addNotification } = useAdmin();

  useEffect(() => {
    setEditValue(value);
  }, [value]);

  const handleSave = async () => {
    if (editValue === value) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      const success = await onSave(editValue);
      if (success) {
        setIsEditing(false);
        // NE PAS marquer comme non sauvé - c'est déjà sauvé !
        // setHasUnsavedChanges(true); // ❌ ERREUR - supprimé
        addNotification({
          type: "success",
          title: "Sauvegardé",
          message: "Modification enregistrée avec succès",
        });
      } else {
        addNotification({
          type: "error",
          title: "Erreur",
          message: "Impossible de sauvegarder la modification",
        });
      }
    } catch (error) {
      addNotification({
        type: "error",
        title: "Erreur",
        message: "Une erreur est survenue lors de la sauvegarde",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditValue(value);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !multiline) {
      e.preventDefault();
      handleSave();
    }
    if (e.key === "Escape") {
      handleCancel();
    }
  };

  // Mode aperçu - pas d'édition possible
  if (previewMode) {
    const Component = multiline ? "div" : "span";
    return <Component className={className}>{value || placeholder}</Component>;
  }

  // Mode édition actif
  if (isEditing) {
    const InputComponent = multiline ? "textarea" : "input";

    return (
      <div className="relative">
        <div className="flex items-start gap-2 bg-white border-2 border-blue-400 rounded-lg p-3 shadow-lg">
          <InputComponent
            type={multiline ? undefined : "text"}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={`
              flex-1 border-0 outline-none resize-none text-gray-900 placeholder-gray-400
              ${multiline ? "min-h-[60px]" : ""}
              ${className}
            `}
            autoFocus
            rows={multiline ? 3 : undefined}
          />
          <div className="flex gap-1 ml-2">
            <button
              onClick={handleSave}
              disabled={isSaving || saving}
              className="w-8 h-8 bg-green-500 hover:bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Sauvegarder"
            >
              {isSaving || saving ? (
                <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                "✓"
              )}
            </button>
            <button
              onClick={handleCancel}
              disabled={isSaving || saving}
              className="w-8 h-8 bg-gray-500 hover:bg-gray-600 text-white rounded-full flex items-center justify-center text-sm transition-colors disabled:opacity-50"
              title="Annuler"
            >
              ✕
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Mode affichage avec possibilité d'édition
  const WrapperComponent = multiline ? "div" : "span";
  const ContentComponent = multiline ? "div" : "span";

  return (
    <WrapperComponent className="relative group">
      <ContentComponent
        onClick={() => setIsEditing(true)}
        className={`
          relative cursor-pointer rounded-lg transition-all duration-200 p-2 min-h-[2.5rem] 
          border-2 border-transparent hover:border-blue-300 hover:bg-blue-50
          ${multiline ? "flex items-center justify-between" : "inline-flex items-center"}
          ${className}
        `}
      >
        <span className={multiline ? "flex-1" : ""}>
          {value || (
            <span className="text-gray-400 italic">
              {placeholder || "Cliquer pour éditer..."}
            </span>
          )}
        </span>

        {/* Icône d'édition qui apparaît au survol */}
        <span
          className={`opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${multiline ? "ml-2" : "ml-1"}`}
        >
          <span className="bg-blue-500 text-white px-2 py-1 rounded text-xs font-medium">
            ✏️ Éditer
          </span>
        </span>
      </ContentComponent>
    </WrapperComponent>
  );
}
