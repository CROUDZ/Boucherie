"use client";

import { useState, useRef, useId } from "react";
import { resizeImageFile } from "@/lib/image-utils";
import { FEATURES } from "@/lib/app-config";

interface EditableImageProps {
  src: string;
  alt: string;
  className?: string;
  onImageChange: (newImageUrl: string) => Promise<void>;
  placeholder?: string;
  targetWidth?: number;
  targetHeight?: number;
}

export default function EditableImage({
  src,
  alt,
  className = "",
  onImageChange,
  placeholder = "Cliquer pour changer l'image",
  targetWidth = 400,
  targetHeight = 400,
}: EditableImageProps) {
  // PRIORITÉ ABSOLUE : Si en mode statique, JAMAIS d'édition d'images
  if (!FEATURES.EDITING_ENABLED || !FEATURES.ADMIN_ENABLED) {
    return (
      <img
        src={src}
        alt={alt}
        className={className}
      />
    );
  }

  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  const handleImageUpload = async (file: File) => {
    console.log(
      "🔄 Début de l'upload d'image:",
      file.name,
      file.size,
      file.type,
    );

    if (!file.type.startsWith("image/")) {
      alert("Veuillez sélectionner un fichier image");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert("La taille du fichier ne doit pas dépasser 10MB");
      return;
    }

    setIsUploading(true);

    try {
      // Redimensionner l'image avant l'upload
      console.log("🖼️ Redimensionnement de l'image...");
      const resizedFile = await resizeImageFile(file, {
        width: targetWidth,
        height: targetHeight,
        quality: 0.85,
        format: "jpeg",
      });

      console.log(
        "✅ Image redimensionnée:",
        resizedFile.name,
        resizedFile.size,
        resizedFile.type,
      );

      const formData = new FormData();
      formData.append("file", resizedFile);

      console.log("📤 Envoi du fichier à l'API...");

      const response = await fetch("/api/upload-image", {
        method: "POST",
        body: formData,
      });

      console.log("📥 Réponse de l'API:", response.status, response.statusText);

      if (!response.ok) {
        const errorData = await response.json();
        console.error("❌ Erreur API:", errorData);
        throw new Error(errorData.error || "Erreur lors de l'upload");
      }

      const result = await response.json();
      console.log("✅ Résultat de l'upload:", result);

      await onImageChange(result.imageUrl);

      console.log("✅ Image uploadée avec succès");
    } catch (error) {
      console.error("❌ Erreur lors de l'upload:", error);
      alert(`Erreur lors de l'upload de l'image: ${error}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log("📁 Fichier sélectionné via input:", e.target.files?.[0]?.name);
    const file = e.target.files?.[0];
    if (file) {
      handleImageUpload(file);
    }
    // Reset l'input pour permettre de sélectionner le même fichier
    e.target.value = "";
  };

  const openFileDialog = () => {
    console.log("🖱️ Ouverture du sélecteur de fichier...");
    if (inputRef.current) {
      inputRef.current.click();
    } else {
      console.error("❌ Référence input introuvable");
    }
  };

  return (
    <div className="relative w-full h-full">
      {/* Image principale */}
      <img
        src={src || "/default-image.webp"}
        alt={alt}
        className={`w-full h-full object-cover transition-all duration-300 ${isUploading ? "opacity-50 blur-sm" : "hover:brightness-90"} ${className}`}
        draggable={false}
      />

      {/* Bouton d'édition visible */}
      <button
        onClick={openFileDialog}
        disabled={isUploading}
        className="absolute inset-0 w-full h-full bg-black/0 hover:bg-black/20 transition-all duration-300 group cursor-pointer disabled:cursor-not-allowed"
        title={placeholder}
      >
        {/* Overlay d'édition */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <div className="bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
            {isUploading ? (
              <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600 mb-2"></div>
                <p className="text-xs font-semibold text-gray-700">Upload...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center text-gray-700">
                <svg
                  className="w-6 h-6 mb-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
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

        {/* Indicateur en mode admin */}
        <div className="absolute top-2 right-2 bg-purple-500 text-white text-xs px-2 py-1 rounded-full shadow-lg">
          ✏️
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
        tabIndex={-1}
      />
    </div>
  );
}
