"use client";

import { useState, useRef, useId, useEffect, useCallback } from "react";
import { resizeImageFile } from "@/lib/image-utils";
import { usePreviewContext } from "@/context/PreviewContext";
import Image from "next/image";

const adminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";

interface EditableImageProps {
  src: string;
  alt: string;
  className?: string;
  onImageChange: (imageUrl: string) => void;
  placeholder?: string;
  targetWidth?: number;
  targetHeight?: number;
  editable?: boolean;
  defaultImage?: string;
  uploadMutation: (file: File) => Promise<string>;
}

export default function EditableImage({
  src,
  alt,
  className = "",
  onImageChange,
  placeholder = "Cliquer pour modifier l'image",
  targetWidth = 400,
  targetHeight = 400,
  editable = true,
  defaultImage = "/default-image.webp",
  uploadMutation,
}: EditableImageProps) {
  const { previewMode } = usePreviewContext();
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [imageLoadError, setImageLoadError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Désactive l'édition si adminMode est false
  const isEditEnabled = adminMode && editable && previewMode === "edit";

  useEffect(() => {
    setImageLoadError(false);
  }, [src]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const showError = useCallback((message: string) => {
    setError(message);
    timeoutRef.current = setTimeout(() => setError(null), 5000);
  }, []);

  const handleImageUpload = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        showError("Veuillez sélectionner un fichier image valide");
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

        const imageUrl = await uploadMutation(resizedFile);
        onImageChange(imageUrl);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Erreur lors de l'envoi";
        showError(`Échec de l'envoi : ${message}`);
      } finally {
        setIsUploading(false);
      }
    },
    [
      onImageChange,
      showError,
      clearError,
      targetWidth,
      targetHeight,
      uploadMutation,
    ],
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleImageUpload(file);
      e.target.value = "";
    },
    [handleImageUpload],
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => setIsDragOver(false), []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      if (isUploading) return;
      const file = e.dataTransfer.files?.[0];
      if (file) handleImageUpload(file);
    },
    [isUploading, handleImageUpload],
  );

  const openFileDialog = useCallback(() => {
    !isUploading && inputRef.current?.click();
  }, [isUploading]);

  const displayedImage = imageLoadError || !src ? defaultImage : src;
  const showOverlay = isEditEnabled && (isDragOver || isUploading);

  // Si adminMode est false, affiche une image simple non modifiable
  if (!adminMode) {
    return (
      <div className={`relative w-full h-full ${className}`}>
        <Image
          src={displayedImage}
          alt={alt}
          fill
          className="object-cover"
          draggable={false}
          onError={() => setImageLoadError(true)}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full ${className}`}
      onDragOver={isEditEnabled ? handleDragOver : undefined}
      onDragLeave={isEditEnabled ? handleDragLeave : undefined}
      onDrop={isEditEnabled ? handleDrop : undefined}
    >
      <Image
        src={displayedImage}
        alt={alt}
        fill
        className="object-cover"
        draggable={false}
        onError={() => setImageLoadError(true)}
      />

      {isEditEnabled && (
        <>
          <button
            onClick={openFileDialog}
            disabled={isUploading}
            className={`absolute inset-0 w-full h-full transition-all duration-300 cursor-pointer disabled:cursor-not-allowed
              ${showOverlay ? "bg-black/30" : "hover:bg-black/20"}`}
            title={placeholder}
            aria-label={placeholder}
            aria-describedby={inputId}
          >
            <div
              className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
                showOverlay ? "opacity-100" : "opacity-0 hover:opacity-100"
              }`}
            >
              <div className="bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
                {isUploading ? (
                  <div className="flex flex-col items-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600 mb-2"></div>
                    <p className="text-xs font-semibold text-gray-700">
                      Envoi en cours...
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-gray-700">
                    <UploadIcon />
                    <p className="text-xs font-semibold mt-1">Modifier</p>
                  </div>
                )}
              </div>
            </div>
          </button>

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
        </>
      )}

      {error && (
        <div
          className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-red-500 text-white text-xs px-3 py-1.5 rounded-lg shadow-lg max-w-[90%] z-10 animate-fadeIn"
          role="alert"
          aria-live="assertive"
        >
          {error}
          <button
            onClick={clearError}
            className="ml-2 focus:outline-none hover:text-gray-200 transition-colors"
            aria-label="Fermer le message d'erreur"
          >
            &times;
          </button>
        </div>
      )}
    </div>
  );
}

const UploadIcon = () => (
  <svg
    className="w-6 h-6"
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
);
