"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { usePreviewContext } from "@/context/PreviewContext";

const adminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";

interface EditableFieldProps {
  value: string;
  onSave: (newValue: string) => Promise<boolean>;
  placeholder?: string;
  multiline?: boolean;
  className?: string;
  label?: string;
  saving?: boolean;
  disabled?: boolean;
}

export default function EditableField({
  value,
  onSave,
  placeholder = "",
  multiline = false,
  className = "",
  label,
  saving = false,
  disabled = false,
}: EditableFieldProps) {
  const { previewMode } = usePreviewContext();
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  console.log("EditableField rendered", value);
  const editingEnabled =
    adminMode && !disabled && previewMode === "edit" && !!onSave;

  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const [isSaving, setIsSaving] = useState(false);
  const safeValue = value ?? "";
  const isEmpty = !safeValue.trim() || safeValue.trim() === placeholder;

  useEffect(() => setEditValue(safeValue), [safeValue]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();

      // Positionne seulement le curseur à la fin pour les champs simples
      if (!multiline) {
        inputRef.current.setSelectionRange(editValue.length, editValue.length);
      }
    }
  }, [isEditing, multiline]); // editValue retiré des dépendances

  const handleSave = useCallback(async () => {
    if (editValue === value) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      const success = await onSave(editValue);
      if (success) setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  }, [editValue, onSave, value]);

  const handleCancel = useCallback(() => {
    setEditValue(value);
    setIsEditing(false);
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !multiline) {
      e.preventDefault();
      handleSave();
    }
    if (e.key === "Escape") {
      handleCancel();
    }
  };

  // Mode lecture seule
  if (!editingEnabled || !isEditing) {
    if (!adminMode) {
      return (
        <span
          className={`inline-block ${className} ${isEmpty ? "text-gray-400 italic" : ""}`}
        >
          {isEmpty ? placeholder || "" : value}
        </span>
      );
    }

    const Container = "span";
    const Content = multiline ? "div" : "span";

    const editHint = editingEnabled
      ? "cursor-pointer border border-transparent hover:border-blue-300 transition-all duration-200"
      : "";

    return (
      <Container
        className={`relative ${multiline ? "block" : "inline-block"} group`}
        onClick={() => editingEnabled && setIsEditing(true)}
      >
        <Content
          className={`
            ${className} 
            ${editHint}
            rounded-lg p-2 min-h-[40px] inline-block
            ${isEmpty ? "text-gray-400 italic" : ""}
            ${multiline ? "whitespace-pre-wrap break-words block w-full" : ""}
          `}
        >
          {isEmpty ? placeholder || "Cliquer pour éditer..." : value}
        </Content>

        {editingEnabled && (
          <span
            className="
              absolute -top-1.5 -right-1.5 bg-blue-500 text-white 
              px-1.5 py-0.5 rounded-full text-[10px] font-medium 
              opacity-0 group-hover:opacity-100 transition-opacity 
              shadow-md flex items-center justify-center
            "
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-3 w-3"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
            </svg>
          </span>
        )}
      </Container>
    );
  }

  // Mode édition - CORRECTION DU PROBLÈME DE COULEUR
  const InputComponent = multiline ? "textarea" : "input";
  const isSavingState = isSaving || saving;

  return (
    <div className={`relative ${multiline ? "w-full" : "inline-block"}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}

      <div className="relative">
        <InputComponent
          ref={inputRef as any}
          type="text"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`
            w-full p-3 bg-white text-gray-900  // Texte en noir garanti
            border border-gray-300 rounded-lg
            focus:outline-none focus:ring-2 focus:ring-blue-500
            ${multiline ? "min-h-[120px] resize-y" : ""}
            ${className}
          `}
          rows={multiline ? 4 : undefined}
          disabled={isSavingState}
          aria-busy={isSavingState}
          style={{ color: "#1a202c" }} // Garantie supplémentaire (text-gray-900)
        />

        <div className="absolute right-2 bottom-2 flex gap-1">
          <button
            onClick={handleCancel}
            disabled={isSavingState}
            className="
              p-1.5 rounded-md bg-white text-gray-500 border border-gray-300
              hover:bg-gray-100 transition-colors disabled:opacity-50
              focus:outline-none focus:ring-1 focus:ring-gray-300
              shadow-sm
            "
            aria-label="Annuler"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>

          <button
            onClick={handleSave}
            disabled={isSavingState}
            className="
              p-1.5 rounded-md bg-white text-blue-600 border border-blue-300
              hover:bg-blue-50 transition-colors disabled:opacity-50
              focus:outline-none focus:ring-1 focus:ring-blue-300
              shadow-sm
            "
            aria-label="Sauvegarder"
          >
            {isSavingState ? (
              <span className="w-4 h-4 block border border-blue-600 border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
