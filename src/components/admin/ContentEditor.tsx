'use client';

import { useState } from 'react';
import { ContentField, ContentFile } from '@/types/admin';
import { gitGateway } from '@/lib/git-gateway';
import { netlifyIdentity } from '@/lib/netlify-identity';
import Image from 'next/image';

interface ContentEditorProps {
  file: ContentFile;
  onSave?: () => void;
}

export default function ContentEditor({ file, onSave }: ContentEditorProps) {
  const [fields, setFields] = useState<ContentField[]>(file.fields);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const updateField = (key: string, value: string) => {
    setFields(prev => prev.map(field => 
      field.key === key ? { ...field, value } : field
    ));
  };

  const handleImageUpload = async (key: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Pour l'instant, on simule l'upload d'image
    // Dans un vrai projet, vous devriez uploader vers Netlify Large Media ou un service tiers
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      updateField(key, result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    try {
      const token = await netlifyIdentity.getToken();
      if (!token) {
        throw new Error('Token d\'authentification non disponible');
      }

      // Convertir les champs en objet JSON
      const content: Record<string, string> = {};
      fields.forEach(field => {
        content[field.key] = field.value;
      });

      await gitGateway.updateContentFile(file.filename, content, token);
      
      setMessage({ type: 'success', text: 'Contenu sauvegardé avec succès!' });
      onSave?.();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      setMessage({ 
        type: 'error', 
        text: `Erreur lors de la sauvegarde: ${error instanceof Error ? error.message : 'Erreur inconnue'}` 
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white shadow rounded-lg p-6 mb-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">
        Édition: {file.filename}
      </h3>

      <div className="space-y-4">
        {fields.map((field) => (
          <div key={field.key}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.label}
            </label>
            
            {field.type === 'text' && (
              <input
                type="text"
                value={field.value}
                onChange={(e) => updateField(field.key, e.target.value)}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm border px-3 py-2"
              />
            )}
            
            {field.type === 'textarea' && (
              <textarea
                value={field.value}
                onChange={(e) => updateField(field.key, e.target.value)}
                rows={4}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm border px-3 py-2"
              />
            )}
            
            {field.type === 'image' && (
              <div className="space-y-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(field.key, e)}
                  className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100"
                />
                {field.value && (
                  <div className="mt-2">
                    <Image 
                      src={field.value} 
                      alt={field.label}
                      width={128}
                      height={128}
                      className="h-32 w-auto object-cover rounded border"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {message && (
        <div className={`mt-4 p-3 rounded-md ${
          message.type === 'success' 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Sauvegarde...
            </>
          ) : (
            'Enregistrer'
          )}
        </button>
      </div>
    </div>
  );
}
