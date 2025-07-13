"use client";

import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";

export default function AuthDebugInfo() {
  const auth = useAuth();
  const [showDebug, setShowDebug] = useState(false);

  // Afficher automatiquement le debug si on est pas authentifié en mode admin
  useEffect(() => {
    if (auth.isAdminMode && !auth.isAuthenticated && !auth.loading) {
      setShowDebug(true);
    }
  }, [auth.isAdminMode, auth.isAuthenticated, auth.loading]);

  if (!auth.isAdminMode) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <button
        onClick={() => setShowDebug(!showDebug)}
        className="bg-blue-600 text-white p-2 rounded-lg text-xs shadow-lg"
      >
        Debug Auth
      </button>

      {showDebug && (
        <div className="mt-2 bg-black text-white p-4 rounded-lg text-xs max-w-md overflow-auto max-h-64">
          <h3 className="font-bold text-sm mb-2">Auth Debug Info</h3>
          <div className="space-y-2">
            <div>
              <strong>Authenticated:</strong>{" "}
              {auth.isAuthenticated ? "✅" : "❌"}
            </div>
            <div>
              <strong>Loading:</strong> {auth.loading ? "⏳" : "✅"}
            </div>
            <div>
              <strong>Admin Mode:</strong> {auth.isAdminMode ? "✅" : "❌"}
            </div>
            <div>
              <strong>User:</strong>{" "}
              {auth.user ? `✅ ${auth.user.user_metadata?.full_name}` : "❌"}
            </div>
            <div>
              <strong>Error:</strong> {auth.error || "None"}
            </div>
            <div>
              <strong>Has Token:</strong>{" "}
              {auth.debugInfo?.hasToken ? "✅" : "❌"}
            </div>
            <div>
              <strong>Has User Data:</strong>{" "}
              {auth.debugInfo?.hasUserData ? "✅" : "❌"}
            </div>
            <hr className="my-2" />
            <div>
              <strong>Environment:</strong>
              <pre className="text-xs mt-1">
                {JSON.stringify(auth.debugInfo?.envVars, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
