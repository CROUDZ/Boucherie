"use client";

import { useState, useRef, useEffect } from "react";
import { useAdminMode } from "@/hooks/useAdminMode";

interface InlineTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
  multiline?: boolean;
  tag?: string; // Type d'élément HTML (h1, h2, p, etc.)
}

export default function InlineTextEditor({
  value,
  onChange,
  className = "",
  placeholder = "Cliquez pour modifier...",
  multiline = false,
  tag = "div",
}: InlineTextEditorProps) {
  const { canEdit } = useAdminMode();
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(value);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  // Si pas en mode édition, affiche juste le texte
  if (!canEdit) {
    const Tag = tag as keyof JSX.IntrinsicElements;
    return <Tag className={className}>{value}</Tag>;
  }

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      if (multiline && inputRef.current instanceof HTMLTextAreaElement) {
        inputRef.current.setSelectionRange(0, inputRef.current.value.length);
      } else if (inputRef.current instanceof HTMLInputElement) {
        inputRef.current.select();
      }
    }
  }, [isEditing, multiline]);

  const handleClick = () => {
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
    if (e.key === "Enter" && !multiline) {
      e.preventDefault();
      handleSave();
    } else if (e.key === "Enter" && multiline && e.ctrlKey) {
      e.preventDefault();
      handleSave();
    } else if (e.key === "Escape") {
      handleCancel();
    }
  };

  if (isEditing) {
    return (
      <div className="relative inline-block w-full">
        {multiline ? (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={tempValue}
            onChange={(e) => setTempValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleSave}
            className={`${className} border-2 border-blue-500 rounded px-2 py-1 w-full resize-none`}
            placeholder={placeholder}
            rows={Math.max(2, tempValue.split("\n").length)}
          />
        ) : (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="text"
            value={tempValue}
            onChange={(e) => setTempValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleSave}
            className={`${className} border-2 border-blue-500 rounded px-2 py-1 w-full`}
            placeholder={placeholder}
          />
        )}
        <div className="absolute -bottom-8 left-0 flex gap-2 text-xs bg-white shadow-lg rounded px-2 py-1 border">
          <span className="text-gray-600">
            {multiline ? "Ctrl+Entrée" : "Entrée"} pour sauver, Échap pour
            annuler
          </span>
        </div>
      </div>
    );
  }

  const Tag = tag as keyof JSX.IntrinsicElements;
  return (
    <Tag
      className={`${className} cursor-pointer hover:bg-blue-50 hover:outline-2 hover:outline-dashed hover:outline-blue-300 transition-all duration-200 rounded px-2 py-1`}
      onClick={handleClick}
      title="Cliquez pour modifier"
    >
      {value || <span className="text-gray-400 italic">{placeholder}</span>}
    </Tag>
  );
}
