"use client";

import { useState, useRef, useId, useEffect, useCallback } from "react";
import { resizeImageFile } from "@/lib/image-utils";
import { usePreviewContext } from "@/context/PreviewContext";

interface EditableImageProps {
  src: string;
  alt: string;
  className?: string;
  onImageChange: (newImageUrl: string) => Promise<void>;
  placeholder?: string;
  targetWidth?: number;
  targetHeight?: number;
  editable?: boolean;
  defaultImage?: string;
}

export default function EditableImage({
  src,
  alt,
  className = "",
  onImageChange,
  placeholder = "Cliquer pour changer l'image",
  targetWidth = 400,
  targetHeight = 400,
  editable = true,
  defaultImage = "/default-image.webp",
}: EditableImageProps) {
  const { previewMode } = usePreviewContext();
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [imageLoadError, setImageLoadError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Détermine si l'édition est activée
  const isEditEnabled = editable && previewMode === "edit";

  // Réinitialise l'état d'erreur quand l'image change
  useEffect(() => {
    setImageLoadError(false);
  }, [src]);

  // Nettoyage du timeout
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const clearError = useCallback(() => {
    setError(null);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const showError = useCallback((message: string) => {
    setError(message);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(clearError, 5000);
  }, [clearError]);

  const handleImageUpload = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) {
      showError("Veuillez sélectionner un fichier image valide");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showError("La taille du fichier ne doit pas dépasser 10MB");
      return;
    }

    setIsUploading(true);
    clearError();

    try {
      const resizedFile = await resizeImageFile(file, {
        width: targetWidth,
        height: targetHeight,
        quality: 0.85,
        format: "jpeg",
      });

      const formData = new FormData();
      formData.append("file", resizedFile);

      const response = await fetch("/api/upload-image", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Erreur lors de l'upload");
      }

      const result = await response.json();
      await onImageChange(result.imageUrl);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erreur inconnue";
      showError(`Échec de l'upload: ${message}`);
      console.error("Erreur upload image:", err);
    } finally {
      setIsUploading(false);
    }
  }, [onImageChange, targetWidth, targetHeight, showError, clearError]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageUpload(file);
    e.target.value = "";
  }, [handleImageUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (isEditEnabled) setIsDragOver(true);
  }, [isEditEnabled]);

  const handleDragLeave = useCallback(() => setIsDragOver(false), []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (!isEditEnabled || isUploading) return;
    
    const file = e.dataTransfer.files?.[0];
    if (file) handleImageUpload(file);
  }, [isEditEnabled, isUploading, handleImageUpload]);

  const openFileDialog = useCallback(() => {
    if (isEditEnabled && inputRef.current && !isUploading) {
      inputRef.current.click();
    }
  }, [isEditEnabled, isUploading]);

  // Rendu conditionnel si non éditable
  if (!isEditEnabled) {
    return (
      <img
        src={imageLoadError ? defaultImage : src || defaultImage}
        alt={alt}
        className={`w-full h-full object-cover ${className}`}
        draggable={false}
        onError={() => setImageLoadError(true)}
      />
    );
  }

  return (
    <div 
      className="relative w-full h-full group"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Image principale */}
      <img
        src={imageLoadError ? defaultImage : src || defaultImage}
        alt={alt}
        className={`w-full h-full object-cover transition-all duration-300 ${
          isUploading ? "opacity-50 blur-sm" : "group-hover:brightness-90"
        } ${className}`}
        draggable={false}
        onError={() => setImageLoadError(true)}
      />

      {/* Overlay interactif */}
      <button
        onClick={openFileDialog}
        disabled={isUploading}
        className={`absolute inset-0 w-full h-full transition-all duration-300 cursor-pointer disabled:cursor-not-allowed
          ${isDragOver 
            ? "bg-blue-500/20 border-2 border-dashed border-blue-400" 
            : "bg-black/0 hover:bg-black/20"}`}
        title={placeholder}
        aria-label={placeholder}
        aria-describedby={inputId}
      >
        {/* Overlay d'édition */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={`bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg transition-opacity duration-300 ${
            isUploading || isDragOver ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}>
            {isUploading ? (
              <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600 mb-2"></div>
                <p className="text-xs font-semibold text-gray-700">Chargement...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center text-gray-700">
                <svg
                  className="w-6 h-6 mb-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <p className="text-xs font-semibold">Modifier</p>
              </div>
            )}
          </div>
        </div>
      </button>

      {/* Input caché */}
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        className="sr-only"
        accept="image/*"
        onChange={handleFileSelect}
        disabled={isUploading}
        aria-disabled={isUploading}
      />

      {/* Affichage des erreurs */}
      {error && (
        <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-red-500 text-white text-xs px-3 py-1.5 rounded-lg shadow-lg max-w-[90%] z-10 animate-fadeIn">
          {error}
          <button 
            onClick={clearError}
            className="ml-2 focus:outline-none hover:text-gray-200 transition-colors"
            aria-label="Fermer l'erreur"
          >
            ×
          </button>
        </div>
      )}

      {/* Indicateur en mode admin */}
      {isEditEnabled && (
        <div className="absolute top-2 right-2 bg-purple-500 text-white text-xs px-2 py-1 rounded-full shadow-lg">
          ✏️
        </div>
      )}
    </div>
  );
}