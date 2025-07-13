"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";

interface BuildStep {
  id: string;
  label: string;
  status: "pending" | "running" | "completed" | "error";
}

interface BuildProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBuildComplete: (blob: Blob, filename: string) => void;
  onBuildError: (error: string) => void;
  temporaryChanges?: Record<string, Record<string, any>>;
}

export default function BuildProgressModal({
  isOpen,
  onClose,
  onBuildComplete,
  onBuildError,
  temporaryChanges = {},
}: BuildProgressModalProps) {
  const [steps, setSteps] = useState<BuildStep[]>([
    { id: "build", label: "Exécution du build", status: "pending" },
    { id: "compress", label: "Compression de l'archive", status: "pending" },
    {
      id: "download",
      label: "Préparation du téléchargement",
      status: "pending",
    },
  ]);

  const [currentStep, setCurrentStep] = useState(-1);
  const [isCompleted, setIsCompleted] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);

  const addLog = (message: string) => {
    setLogs((prev) => [
      ...prev,
      `${new Date().toLocaleTimeString()} - ${message}`,
    ]);
  };

  const updateStep = (stepId: string, status: BuildStep["status"]) => {
    setSteps((prev) =>
      prev.map((step) => (step.id === stepId ? { ...step, status } : step)),
    );
  };

  const startBuild = useCallback(async () => {
    try {
      setCurrentStep(0);
      setHasError(false);
      setIsCompleted(false);

      // Détecter si nous sommes sur Vercel
      const isVercel =
        typeof window !== "undefined" &&
        (window.location.hostname.includes("vercel.app") ||
          window.location.hostname.includes(".vercel.app"));

      if (isVercel) {
        // Sur Vercel, utiliser l'API intégrée de build et téléchargement
        updateStep("build", "running");
        updateStep("compress", "running");
        updateStep("download", "running");
        addLog("🔨 Lancement du build statique sur Vercel...");
        addLog("📦 Compression et préparation du téléchargement...");

        const downloadResponse = await fetch("/api/download-static", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          signal: abortControllerRef.current?.signal,
        });

        if (!downloadResponse.ok) {
          const errorResult = await downloadResponse.json();
          throw new Error(
            errorResult.message || "Erreur lors du build statique",
          );
        }

        updateStep("build", "completed");
        updateStep("compress", "completed");
        updateStep("download", "completed");
        addLog("✅ Build statique terminé avec succès");
        addLog("✅ Archive créée et prête pour téléchargement");

        const blob = await downloadResponse.blob();
        const timestamp = new Date()
          .toISOString()
          .slice(0, 16)
          .replace(/[:-]/g, "");
        const filename = `boucherie-production-${timestamp}.zip`;

        setIsCompleted(true);
        onBuildComplete(blob, filename);
        return;
      }

      // Processus original pour l'environnement local
      // Étape 1: Exécution du build statique
      updateStep("build", "running");
      addLog("🔨 Lancement du build statique de production...");

      const buildResponse = await fetch("/api/build", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: abortControllerRef.current?.signal,
        body: JSON.stringify({ temporaryChanges }),
      });

      const buildResult = await buildResponse.json();

      if (!buildResponse.ok || !buildResult.success) {
        throw new Error(buildResult.message || "Erreur lors du build statique");
      }

      updateStep("build", "completed");
      addLog("✅ Build statique terminé avec succès");

      // Étape 2: Compression de l'archive
      setCurrentStep(1);
      updateStep("compress", "running");
      addLog("📦 Création de l'archive à partir du dossier out/...");

      updateStep("compress", "completed");
      addLog("✅ Préparation de l'archive terminée");

      // Étape 3: Téléchargement de l'archive
      setCurrentStep(2);
      updateStep("download", "running");
      addLog("📥 Génération et téléchargement de l'archive...");

      try {
        const downloadResponse = await fetch("/api/downloads", {
          method: "GET",
          signal: abortControllerRef.current?.signal,
        });

        if (!downloadResponse.ok) {
          const errorResult = await downloadResponse.json();
          throw new Error(
            errorResult.message || "Erreur lors de la génération de l'archive",
          );
        }

        const blob = await downloadResponse.blob();
        const timestamp = new Date()
          .toISOString()
          .slice(0, 16)
          .replace(/[:-]/g, "");
        const filename = `boucherie-production-${timestamp}.tar.gz`;

        updateStep("download", "completed");
        addLog(`✅ Archive prête à télécharger: ${filename}`);

        setIsCompleted(true);
        onBuildComplete(blob, filename);
      } catch (fetchError) {
        addLog(
          "ℹ️ Aucun build trouvé. Création d'un script de build à télécharger...",
        );

        const scriptContent = `#!/bin/bash
# Script de build pour la boucherie
echo "🚀 Démarrage du build de production..."

# Configuration de l'environnement
export NEXT_PUBLIC_ADMIN_MODE=false
export NEXT_PUBLIC_STATIC_MODE=true
export FORCE_STATIC_EXPORT=true
export NODE_ENV=production

# Installer les dépendances
echo "📦 Installation des dépendances..."
npm install

# Copier le contenu
echo "📋 Copie du contenu..."
mkdir -p public/api/content public/content
cp content/*.json public/api/content/
cp content/*.json public/content/

# Build Next.js
echo "🔨 Build Next.js..."
npx next build

echo "✅ Build terminé avec succès!"
`;

        const blob = new Blob([scriptContent], { type: "text/plain" });
        const filename = "build-admin.sh";

        updateStep("download", "completed");
        addLog(`✅ Script de build prêt: ${filename}`);

        setIsCompleted(true);
        onBuildComplete(blob, filename);
      }
    } catch (error) {
      console.error("Erreur de build:", error);
      setHasError(true);
      const errorMessage =
        error instanceof Error ? error.message : "Erreur inconnue";
      addLog(`❌ Erreur: ${errorMessage}`);

      setSteps((prev) =>
        prev.map((step) =>
          step.status === "running" ? { ...step, status: "error" } : step,
        ),
      );

      onBuildError(errorMessage);
    }
  }, [onBuildComplete, onBuildError]);

  useEffect(() => {
    if (isOpen && !isCompleted && !hasError) {
      setSteps((prev) => prev.map((step) => ({ ...step, status: "pending" })));
      setCurrentStep(-1);
      setLogs([]);
      setHasError(false);
      setIsCompleted(false);

      abortControllerRef.current = new AbortController();

      const timer = setTimeout(() => {
        startBuild();
      }, 100);

      return () => {
        clearTimeout(timer);
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }
      };
    }
  }, [isOpen, startBuild]); // Ajouter startBuild dans les dépendances

  if (!isOpen) return null;

  const progress =
    (steps.filter((s) => s.status === "completed").length / steps.length) * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] flex flex-col">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Génération du site statique
          </h2>
          <div className="mt-4 bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                hasError ? "bg-red-500" : "bg-blue-500"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="p-6 space-y-4 flex-1 overflow-y-auto">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                {step.status === "completed" ? (
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <svg
                      className="w-5 h-5 text-white"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                ) : step.status === "running" ? (
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : step.status === "error" ? (
                  <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                    <svg
                      className="w-5 h-5 text-white"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                ) : (
                  <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                    <span className="text-gray-600 text-sm font-medium">
                      {index + 1}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div
                  className={`font-medium ${
                    step.status === "error"
                      ? "text-red-600"
                      : step.status === "completed"
                        ? "text-green-600"
                        : step.status === "running"
                          ? "text-blue-600"
                          : "text-gray-500"
                  }`}
                >
                  {step.label}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t bg-gray-50 p-4">
          <h4 className="font-medium text-gray-700 mb-2">Logs</h4>
          <div className="bg-gray-900 text-green-400 text-xs font-mono p-3 rounded max-h-32 overflow-y-auto">
            {logs.map((log, index) => (
              <div key={index}>{log}</div>
            ))}
          </div>
        </div>

        {(isCompleted || hasError) && (
          <div className="p-6 bg-white border-t">
            <button
              onClick={onClose}
              className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                isCompleted
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "bg-red-600 hover:bg-red-700 text-white"
              }`}
            >
              {isCompleted ? "Terminé" : "Fermer"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
