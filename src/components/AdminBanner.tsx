"use client";

import React from 'react';
import Link from 'next/link';

interface AdminBannerProps {
  saving?: boolean;
  onPreview?: () => void;
  onPublish?: () => void;
}

export default function AdminBanner({ saving = false, onPreview, onPublish }: AdminBannerProps) {
  return (
    <div className="fixed top-0 left-0 right-0 z-[60] bg-purple-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></span>
            <span className="font-semibold">Mode Administration</span>
          </div>
          {saving && (
            <div className="text-sm opacity-90">
              💾 Sauvegarde automatique...
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={onPreview}
            className="px-4 py-2 bg-purple-700 hover:bg-purple-800 rounded-lg transition-colors text-sm font-medium"
          >
            👁️ Aperçu
          </button>
          <button
            onClick={onPublish}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors text-sm font-medium"
          >
            🚀 Publier
          </button>
          <Link
            href="/"
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors text-sm font-medium"
          >
            🏠 Site Public
          </Link>
        </div>
      </div>
    </div>
  );
}
