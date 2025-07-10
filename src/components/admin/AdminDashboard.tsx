'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { ContentFile } from '@/types/admin';
import ContentEditor from './ContentEditor';
import ErrorBoundary from './ErrorBoundary';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [contentFiles, setContentFiles] = useState<ContentFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<ContentFile | null>(null);

  useEffect(() => {
    loadContentFiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadContentFiles = async () => {
    try {
      // Charger les fichiers de contenu
      const files = ['home.json', 'about.json', 'products.json', 'contact.json'];
      const contentFiles: ContentFile[] = [];

      for (const filename of files) {
        try {
          const response = await fetch(`/api/content/${filename}`);
          if (response.ok) {
            const content = await response.json();
            const fields = Object.entries(content).map(([key, value]) => ({
              key,
              value: String(value),
              type: getFieldType(key, String(value)),
              label: formatLabel(key)
            }));

            contentFiles.push({
              filename,
              fields
            });
          }
        } catch (error) {
          console.error(`Erreur lors du chargement de ${filename}:`, error);
        }
      }

      setContentFiles(contentFiles);
    } catch (error) {
      console.error('Erreur lors du chargement des fichiers:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFieldType = (key: string, value: string): 'text' | 'textarea' | 'image' => {
    if (key.toLowerCase().includes('image') || key.toLowerCase().includes('photo')) {
      return 'image';
    }
    if (value.length > 100 || key.toLowerCase().includes('description')) {
      return 'textarea';
    }
    return 'text';
  };

  const formatLabel = (key: string): string => {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  };

  const handleFileSelect = (file: ContentFile) => {
    setSelectedFile(file);
  };

  const handleSaveSuccess = () => {
    // Recharger les fichiers après la sauvegarde
    loadContentFiles();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Administration</h1>
              <p className="text-sm text-gray-600">
                Connecté en tant que: {user?.email}
              </p>
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              Se déconnecter
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Liste des fichiers */}
          <div className="lg:col-span-1">
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Fichiers de contenu
              </h2>
              <nav className="space-y-2">
                {contentFiles.map((file) => (
                  <button
                    key={file.filename}
                    onClick={() => handleFileSelect(file)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      selectedFile?.filename === file.filename
                        ? 'bg-red-100 text-red-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    {file.filename.replace('.json', '')}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Zone d'édition principale */}
          <div className="lg:col-span-3">
            <ErrorBoundary>
              {selectedFile ? (
                <ContentEditor 
                  file={selectedFile} 
                  onSave={handleSaveSuccess}
                />
              ) : (
                <div className="bg-white shadow rounded-lg p-6">
                  <div className="text-center">
                    <svg
                      className="mx-auto h-12 w-12 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">
                      Sélectionnez un fichier
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Choisissez un fichier de contenu dans la sidebar pour commencer l'édition.
                    </p>
                  </div>
                </div>
              )}
            </ErrorBoundary>
          </div>
        </div>
      </div>
    </div>
  );
}
