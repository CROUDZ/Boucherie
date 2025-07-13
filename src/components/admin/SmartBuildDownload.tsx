"use client";

import React, { useState, useEffect } from "react";
import DownloadBuildButton from "./DownloadBuildButton";
import ClientSideBuildDownload from "./ClientSideBuildDownload";

interface SmartBuildDownloadProps {
  className?: string;
}

export default function SmartBuildDownload({
  className = "",
}: SmartBuildDownloadProps) {
  const [apiAvailable, setApiAvailable] = useState<boolean | null>(null);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    checkApiAvailability();
  }, []);

  const checkApiAvailability = async () => {
    try {
      setIsChecking(true);

      // Test avec une requête GET pour vérifier l'availability
      const response = await fetch("/api/download-build", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const contentType = response.headers.get("content-type");

      // Si on reçoit du HTML, l'API n'existe pas
      if (contentType?.includes("text/html")) {
        setApiAvailable(false);
        return;
      }

      // Si on reçoit du JSON et le statut est correct, l'API existe
      if (contentType?.includes("application/json")) {
        if (response.status === 200 || response.status === 403) {
          // 200 = OK, 403 = Forbidden mais l'API existe
          setApiAvailable(true);
          return;
        }
      }

      // Dans tous les autres cas, considérer l'API comme non disponible
      setApiAvailable(false);
    } catch (error) {
      console.warn("API check failed:", error);
      setApiAvailable(false);
    } finally {
      setIsChecking(false);
    }
  };

  if (isChecking) {
    return (
      <div className={`space-y-4 ${className}`}>
        <div className="flex items-center justify-center p-4">
          <svg
            className="animate-spin w-6 h-6 text-blue-600"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              className="opacity-25"
            />
            <path
              fill="currentColor"
              d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 0 1 4 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              className="opacity-75"
            />
          </svg>
          <span className="ml-2 text-gray-600">Vérification de l'API...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Affichage du statut de l'API */}
      <div
        className={`
        p-3 rounded-lg text-sm border
        ${
          apiAvailable
            ? "bg-green-50 text-green-700 border-green-200"
            : "bg-yellow-50 text-yellow-700 border-yellow-200"
        }
      `}
      >
        <div className="flex items-center space-x-2">
          {apiAvailable ? (
            <>
              <svg
                className="w-4 h-4 text-green-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <span>
                <strong>API Serveur :</strong> Disponible - Build complet
                possible
              </span>
            </>
          ) : (
            <>
              <svg
                className="w-4 h-4 text-yellow-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <span>
                <strong>API Serveur :</strong> Non disponible - Mode client
                utilisé
              </span>
            </>
          )}
        </div>
      </div>

      {/* Composant de téléchargement approprié */}
      {apiAvailable ? (
        <DownloadBuildButton className="" />
      ) : (
        <ClientSideBuildDownload className="" />
      )}

      {/* Option de retry si l'API n'est pas disponible */}
      {!apiAvailable && (
        <button
          onClick={checkApiAvailability}
          className="w-full px-4 py-2 text-sm text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
        >
          🔄 Revérifier l'API Serveur
        </button>
      )}

      {/* Informations sur les différents modes */}
      <div className="text-xs text-gray-500 space-y-2">
        <div className="border-t pt-3">
          <p className="font-medium mb-2">📋 Modes de téléchargement :</p>
          <ul className="space-y-1">
            <li>
              <strong>• API Serveur :</strong> Build Next.js complet avec toutes
              les pages HTML
            </li>
            <li>
              <strong>• Mode Client :</strong> Contenu JSON et assets pour
              déploiement manuel
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
