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

  const editingEnabled = adminMode && !disabled && previewMode === "edit" && !!onSave;

  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const [isSaving, setIsSaving] = useState(false);
  const safeValue = value ?? "";
  const isEmpty = !safeValue.trim() || safeValue.trim() === placeholder;

  useEffect(() => setEditValue(safeValue), [safeValue]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();

      if (
        multiline &&
        typeof editValue === "string" &&
        "setSelectionRange" in inputRef.current
      ) {
        inputRef.current.setSelectionRange(editValue.length, editValue.length);
      }
    }
  }, [isEditing, multiline, editValue]);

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
      ? "cursor-pointer border border-2 border-transparent border-dashed hover:border-blue-500 hover:border-2"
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
            rounded-lg p-2 min-h-[40px] transition-all inline-block
            ${isEmpty ? "text-gray-400 italic" : ""}
            ${multiline ? "whitespace-pre-wrap break-words block w-full" : ""}
          `}
        >
          {isEmpty ? placeholder || "Cliquer pour éditer..." : value}
        </Content>

        {editingEnabled && (
          <span
            className="
              absolute -top-2 -right-2 bg-blue-500 text-white 
              px-2 py-1 rounded text-xs font-medium opacity-0 
              group-hover:opacity-100 transition-opacity shadow-md
            "
          >
            ✏️
          </span>
        )}
      </Container>
    );
  }

  // Mode édition
  const InputComponent = multiline ? "textarea" : "input";
  const isSavingState = isSaving || saving;

  return (
    <div className="relative">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}

      <div className="flex items-start gap-2 bg-white border-2 border-blue-400 rounded-lg p-3 shadow-lg">
        <InputComponent
          ref={inputRef as any}
          type="text"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`
            flex-1 border-0 outline-none resize-none text-gray-900 
            placeholder-gray-400 bg-transparent
            ${multiline ? "min-h-[80px]" : ""}
            ${className}
          `}
          rows={multiline ? 4 : undefined}
          disabled={isSavingState}
          aria-busy={isSavingState}
        />

        <div className="flex flex-col gap-1">
          <button
            onClick={handleSave}
            disabled={isSavingState}
            className="
              w-8 h-8 bg-green-500 hover:bg-green-600 text-white 
              rounded-full flex items-center justify-center text-sm 
              font-bold transition-colors disabled:opacity-50
              focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500
            "
            aria-label="Sauvegarder"
          >
            {isSavingState ? (
              <span className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              "✓"
            )}
          </button>

          <button
            onClick={handleCancel}
            disabled={isSavingState}
            className="
              w-8 h-8 bg-gray-500 hover:bg-gray-600 text-white 
              rounded-full flex items-center justify-center text-sm 
              transition-colors disabled:opacity-50
              focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500
            "
            aria-label="Annuler"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
