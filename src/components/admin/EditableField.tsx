"use client";

import React, { useState, useEffect, useRef } from "react";

interface EditableFieldProps {
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "textarea" | "image";
  placeholder?: string;
  label?: string;
  className?: string;
  tag?: "span" | "div" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p";
  rows?: number;
  disabled?: boolean;
}

export default function EditableField({
  value,
  onChange,
  type = "text",
  placeholder = "Cliquez pour éditer...",
  label,
  className = "",
  tag = "span",
  rows = 3,
  disabled = false,
}: EditableFieldProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(value);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  // Mode admin - utiliser la configuration centralisée
  const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
  const isStaticMode = process.env.NEXT_PUBLIC_STATIC_MODE === "true";
  const showAdminFeatures = isAdminMode && !isStaticMode;

  // Synchroniser avec les props
  useEffect(() => {
    setTempValue(value);
  }, [value]);

  // Focus sur l'input quand on entre en mode édition
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      if (type === "text") {
        inputRef.current.select();
      }
    }
  }, [isEditing, type]);

  const handleEdit = () => {
    if (!isAdminMode || disabled) return;
    setIsEditing(true);
    setTempValue(value);
  };

  const handleSave = () => {
    onChange(tempValue);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempValue(value);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && type !== "textarea") {
      e.preventDefault();
      handleSave();
    } else if (e.key === "Escape") {
      e.preventDefault();
      handleCancel();
    } else if (e.key === "Enter" && e.ctrlKey && type === "textarea") {
      e.preventDefault();
      handleSave();
    }
  };

  // Mode statique : afficher juste la valeur
  if (!showAdminFeatures) {
    const Tag = tag;
    return <Tag className={className}>{value || placeholder}</Tag>;
  }

  // Mode admin en édition
  if (isEditing) {
    return (
      <div className={`relative inline-block w-full ${className}`}>
        {label && (
          <div className="text-xs text-purple-600 font-medium mb-1">
            {label}
          </div>
        )}

        <div className="relative">
          {type === "textarea" ? (
            <textarea
              ref={inputRef as React.RefObject<HTMLTextAreaElement>}
              value={tempValue}
              onChange={(e) => setTempValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              rows={rows}
              className="w-full px-3 py-2 border-2 border-purple-300 rounded-lg resize-none focus:outline-none focus:border-purple-500 bg-white"
            />
          ) : (
            <input
              ref={inputRef as React.RefObject<HTMLInputElement>}
              type="text"
              value={tempValue}
              onChange={(e) => setTempValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              className="w-full px-3 py-2 border-2 border-purple-300 rounded-lg focus:outline-none focus:border-purple-500 bg-white"
            />
          )}

          {/* Boutons de validation */}
          <div className="flex gap-1 mt-2">
            <button
              onClick={handleSave}
              className="px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600 transition-colors"
            >
              ✓ Sauvegarder
            </button>
            <button
              onClick={handleCancel}
              className="px-3 py-1 bg-gray-500 text-white text-sm rounded hover:bg-gray-600 transition-colors"
            >
              ✕ Annuler
            </button>
          </div>

          <div className="text-xs text-gray-500 mt-1">
            {type === "textarea" ? "Ctrl+Entrée" : "Entrée"} pour sauvegarder •
            Échap pour annuler
          </div>
        </div>
      </div>
    );
  }

  // Mode admin en lecture
  const Tag = tag;
  const displayValue = value || placeholder;

  return (
    <div className={`relative group ${className}`}>
      {label && (
        <div className="text-xs text-purple-600 font-medium mb-1">{label}</div>
      )}

      <Tag
        onClick={handleEdit}
        className={`
          cursor-pointer 
          transition-all duration-200
          ${!value ? "text-gray-400 italic" : ""}
          ${!disabled ? "group-hover:bg-purple-50 group-hover:outline-2 group-hover:outline-dashed group-hover:outline-purple-300" : ""}
          ${disabled ? "cursor-not-allowed opacity-50" : ""}
          px-2 py-1 rounded
        `}
        title={disabled ? "Champ désactivé" : "Cliquez pour éditer"}
      >
        {displayValue}
      </Tag>

      {/* Indicateur d'édition */}
      {!disabled && (
        <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="bg-purple-500 text-white text-xs px-2 py-1 rounded-full">
            ✏️ Éditer
          </span>
        </div>
      )}
    </div>
  );
}
