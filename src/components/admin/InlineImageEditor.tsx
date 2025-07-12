"use client";

import { useState, useRef } from "react";
import { useAdminMode } from "@/hooks/useAdminMode";
import Image from "next/image";

interface InlineImageEditorProps {
  src: string;
  alt: string;
  onChange: (src: string, alt?: string) => void;
  className?: string;
  width?: number;
  height?: number;
}

export default function InlineImageEditor({
  src,
  alt,
  onChange,
  className = "",
  width,
  height
}: InlineImageEditorProps) {
  const { canEdit } = useAdminMode();
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Si pas en mode édition, affiche juste l'image
  if (!canEdit) {
    return (
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={className}
      />
    );
  }

  const handleClick = () => {
    setIsEditing(true);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setIsEditing(false);
      return;
    }

    // Vérifier que c'est une image
    if (!file.type.startsWith('image/')) {
      alert('Veuillez sélectionner un fichier image');
      setIsEditing(false);
      return;
    }

    setIsUploading(true);

    try {
      // Créer un FormData pour l'upload
      const formData = new FormData();
      formData.append('file', file);

      // Upload vers l'API
      const response = await fetch('/api/upload-image', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Erreur lors de l\'upload');
      }

      const result = await response.json();
      
      // Mettre à jour l'image avec la nouvelle URL
      onChange(result.imageUrl, alt); // ✅ Correction: utiliser "imageUrl" au lieu de "url"
      
    } catch (error) {
      console.error('Erreur upload:', error);
      alert('Erreur lors de l\'upload de l\'image');
    } finally {
      setIsUploading(false);
      setIsEditing(false);
    }
  };

  return (
    <div className="relative inline-block group">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={`${className} cursor-pointer transition-all duration-200 ${
          canEdit
            ? 'hover:opacity-80 hover:outline-2 hover:outline-dashed hover:outline-blue-300'
            : ''
        }`}
        onClick={handleClick}
      />
      
      {canEdit && (
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black bg-opacity-30 rounded">
          <div className="bg-white px-3 py-1 rounded shadow text-sm font-medium">
            {isUploading ? 'Upload...' : 'Changer l\'image'}
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
