'use client';

import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useAdmin } from '@/contexts/AdminContext';

export default function AuthDebug() {
  const { user, loading, error, isAuthenticated, isAdmin } = useAuth();
  const { hasUnsavedChanges, setHasUnsavedChanges } = useAdmin();

  return (
    <div className="fixed top-4 left-4 z-50 bg-white p-4 rounded shadow-lg border text-xs max-w-md">
      <h3 className="font-bold mb-2">Auth Debug Info:</h3>
      <div className="space-y-1">
        <div>Loading: {loading.toString()}</div>
        <div>Authenticated: {isAuthenticated.toString()}</div>
        <div>Is Admin: {isAdmin.toString()}</div>
        <div>User: {user ? user.email : 'null'}</div>
        <div>Error: {error || 'none'}</div>
        <div>Has Unsaved Changes: {hasUnsavedChanges.toString()}</div>
        <div>Admin Mode Env: {process.env.NEXT_PUBLIC_ADMIN_MODE}</div>
        <div>Node Env: {process.env.NODE_ENV}</div>
      </div>
      <div className="mt-2 space-x-2">
        <button 
          onClick={() => setHasUnsavedChanges(true)}
          className="px-2 py-1 bg-red-500 text-white rounded text-xs"
        >
          Set Changes
        </button>
        <button 
          onClick={() => setHasUnsavedChanges(false)}
          className="px-2 py-1 bg-green-500 text-white rounded text-xs"
        >
          Clear Changes
        </button>
      </div>
    </div>
  );
}
