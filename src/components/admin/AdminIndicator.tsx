"use client";

import { FEATURES } from "@/lib/app-config";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import { FaEdit, FaUser, FaSignOutAlt, FaTimes } from "react-icons/fa";
import LoginForm from "./LoginForm";

export default function AdminIndicator() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // N'affiche rien si pas en mode admin
  if (!FEATURES.ADMIN_ENABLED || !FEATURES.EDITING_ENABLED) return null;

  // Utilisation défensive de useAuth
  let authData;
  try {
    authData = useAuth();
  } catch (error) {
    console.error("Erreur useAuth dans AdminIndicator:", error);
    return null;
  }

  const { user, login, logout, loading, isAuthenticated, isDevelopment } = authData;
  const canEdit = isAuthenticated && isDevelopment;

  const handleLogin = async () => {
    if (isDevelopment) {
      // En développement, connexion directe
      await login();
    } else {
      // En production, afficher le modal de connexion
      setShowLoginModal(true);
    }
  };

  const handleLoginSuccess = () => {
    setShowLoginModal(false);
    setIsExpanded(false);
  };

  return (
    <div className="fixed top-4 right-4 z-50">
      {/* Bouton principal */}
      <div className="relative">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={`flex items-center gap-2 px-4 py-2 rounded-full shadow-lg transition-all duration-200 ${
            canEdit 
              ? 'bg-green-500 hover:bg-green-600 text-white' 
              : 'bg-yellow-500 hover:bg-yellow-600 text-white'
          }`}
          title={canEdit ? "Mode édition actif" : "Mode admin (pas d'édition)"}
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <FaEdit className="w-4 h-4" />
          )}
          <span className="font-medium">
            {canEdit ? "Édition" : "Admin"}
          </span>
          {user && (
            <div className="w-2 h-2 bg-white rounded-full" />
          )}
        </button>

        {/* Menu étendu */}
        {isExpanded && (
          <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border overflow-hidden">
            {/* Statut */}
            <div className="p-4 bg-gray-50 border-b">
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-3 h-3 rounded-full ${canEdit ? 'bg-green-500' : 'bg-yellow-500'}`} />
                <span className="font-medium text-gray-800">
                  {canEdit ? "Édition active" : "Mode admin"}
                </span>
              </div>
              {user ? (
                <div className="text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <FaUser className="w-3 h-3" />
                    {user.email}
                  </div>
                </div>
              ) : (
                <div className="text-sm text-orange-600">
                  Non authentifié
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="p-2">
              {!user ? (
                <button
                  onClick={handleLogin}
                  disabled={loading}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-gray-100 rounded transition-colors disabled:opacity-50"
                >
                  <FaUser className="w-4 h-4 text-blue-500" />
                  <span>Se connecter</span>
                </button>
              ) : (
                <button
                  onClick={logout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-gray-100 rounded transition-colors"
                >
                  <FaSignOutAlt className="w-4 h-4 text-red-500" />
                  <span>Se déconnecter</span>
                </button>
              )}

              <div className="border-t my-2"></div>

              <div className="px-3 py-2 text-xs text-gray-500">
                <div className="flex justify-between">
                  <span>Mode admin:</span>
                  <span className="text-green-600">✓</span>
                </div>
                <div className="flex justify-between">
                  <span>Édition:</span>
                  <span className={canEdit ? "text-green-600" : "text-red-600"}>
                    {canEdit ? "✓" : "✗"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Authentifié:</span>
                  <span className={user ? "text-green-600" : "text-red-600"}>
                    {user ? "✓" : "✗"}
                  </span>
                </div>
              </div>
            </div>

            {/* Instructions */}
            {canEdit && (
              <div className="p-3 bg-blue-50 border-t text-xs text-blue-700">
                💡 Cliquez sur les textes et images pour les modifier directement
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal de connexion */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <button
              onClick={() => setShowLoginModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <FaTimes />
            </button>
            <LoginForm onLoginSuccess={handleLoginSuccess} />
          </div>
        </div>
      )}
    </div>
  );
}
