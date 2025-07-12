"use client";

import React, { useState, useEffect, useRef } from "react";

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
}

export default function BuildProgressModal({
  isOpen,
  onClose,
  onBuildComplete,
  onBuildError,
}: BuildProgressModalProps) {
  const [steps, setSteps] = useState<BuildStep[]>([
    { id: "build", label: "Exécution du build", status: "pending" },
    { id: "compress", label: "Compression de l'archive", status: "pending" },
    { id: "download", label: "Préparation du téléchargement", status: "pending" },
  ]);

  const [currentStep, setCurrentStep] = useState(-1);
  const [isCompleted, setIsCompleted] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()} - ${message}`]);
  };

  const updateStep = (stepId: string, status: BuildStep["status"]) => {
    setSteps(prev => prev.map(step => 
      step.id === stepId ? { ...step, status } : step
    ));
  };

  const startBuild = async () => {
    try {
      setCurrentStep(0);
      setHasError(false);
      setIsCompleted(false);
      
      // Étape 1: Exécution du build statique
      updateStep("build", "running");
      addLog("🔨 Lancement du build statique de production...");

      const buildResponse = await fetch("/api/build", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: abortControllerRef.current?.signal,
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
      
      // Pas besoin d'appel séparé, l'API downloads va créer l'archive
      updateStep("compress", "completed");
      addLog("✅ Préparation de l'archive terminée");

      // Étape 3: Téléchargement de l'archive
      setCurrentStep(2);
      updateStep("download", "running");
      addLog("📥 Génération et téléchargement de l'archive...");

      try {
        // Télécharger l'archive générée à partir du dossier out/
        const downloadResponse = await fetch("/api/downloads", {
          method: "GET",
          signal: abortControllerRef.current?.signal,
        });

        if (!downloadResponse.ok) {
          const errorResult = await downloadResponse.json();
          throw new Error(errorResult.message || "Erreur lors de la génération de l'archive");
        }

        const blob = await downloadResponse.blob();
        const timestamp = new Date().toISOString().slice(0, 16).replace(/[:-]/g, "");
        const filename = `boucherie-production-${timestamp}.tar.gz`;

        updateStep("download", "completed");
        addLog(`✅ Archive prête à télécharger: ${filename}`);

        setIsCompleted(true);
        onBuildComplete(blob, filename);
      } catch (fetchError) {
        throw new Error("Erreur lors du téléchargement de l'archive");
        addLog("ℹ️ Aucun build trouvé. Création d'un script de build à télécharger...");
        
        const scriptContent = `#!/bin/bash
# Script de build pour la boucherie
echo "🚀 Démarrage du build de production..."

# Nettoyer les anciens builds
if [ -d "out" ]; then
    echo "🧹 Nettoyage du dossier out..."
    rm -rf out
fi

if [ -f "boucherie-build.tar.gz" ]; then
    echo "🧹 Suppression de l'ancienne archive..."
    rm -f boucherie-build.tar.gz
fi

# Installer les dépendances si nécessaire
if [ ! -d "node_modules" ]; then
    echo "📦 Installation des dépendances..."
    npm install
fi

# Copier le contenu
echo "📋 Copie du contenu..."
mkdir -p public/api/content public/content
cp content/*.json public/api/content/
cp content/*.json public/content/

# Faire le build Next.js
echo "🔨 Build Next.js en cours..."
FORCE_STATIC_EXPORT=true npm run build

# Vérifier que le build a réussi
if [ ! -d "out" ]; then
    echo "❌ Erreur: Le dossier 'out' n'a pas été créé"
    exit 1
fi

# Créer l'archive
echo "📦 Création de l'archive..."
tar -czf boucherie-build.tar.gz -C out .

# Vérifier que l'archive a été créée
if [ ! -f "boucherie-build.tar.gz" ]; then
    echo "❌ Erreur: L'archive n'a pas été créée"
    exit 1
fi

echo "✅ Build terminé avec succès!"
echo "📦 Archive créée: boucherie-build.tar.gz"
echo "🎉 Vous pouvez maintenant télécharger l'archive depuis l'interface admin!"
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
      const errorMessage = error instanceof Error ? error.message : "Erreur inconnue";
      addLog(`❌ Erreur: ${errorMessage}`);
      
      // Marquer l'étape courante comme en erreur
      if (currentStep >= 0 && currentStep < steps.length) {
        updateStep(steps[currentStep].id, "error");
      }
      
      onBuildError(errorMessage);
    }
  };

  useEffect(() => {
    if (isOpen && !isCompleted && !hasError) {
      // Reset state
      setSteps(prev => prev.map(step => ({ ...step, status: "pending" })));
      setCurrentStep(-1);
      setLogs([]);
      setHasError(false);
      setIsCompleted(false);
      
      abortControllerRef.current = new AbortController();
      
      // Petite pause avant de commencer
      const timer = setTimeout(() => {
        startBuild();
      }, 500);
      
      return () => clearTimeout(timer);
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const progress = ((steps.filter(s => s.status === "completed").length) / steps.length) * 100;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold">Build en cours</h3>
              <p className="text-blue-100 text-sm mt-1">
                Génération du site statique
              </p>
            </div>
            {(isCompleted || hasError) && (
              <button
                onClick={onClose}
                className="text-white/80 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="p-6 bg-gray-50">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-700">
              Progression
            </span>
            <span className="text-2xl font-bold text-blue-600">
              {Math.round(progress)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className={`h-3 rounded-full transition-all duration-500 ${
                hasError
                  ? "bg-red-500"
                  : isCompleted
                  ? "bg-green-500"
                  : "bg-blue-500"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Steps */}
        <div className="p-6 space-y-4 max-h-60 overflow-y-auto">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center gap-4">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  step.status === "completed"
                    ? "bg-green-100 text-green-600"
                    : step.status === "running"
                    ? "bg-blue-100 text-blue-600"
                    : step.status === "error"
                    ? "bg-red-100 text-red-600"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {step.status === "completed" ? (
                  "✓"
                ) : step.status === "running" ? (
                  <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                ) : step.status === "error" ? (
                  "✗"
                ) : (
                  index + 1
                )}
              </div>
              <div className="flex-1">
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

        {/* Logs */}
        <div className="border-t bg-gray-50 p-4">
          <h4 className="font-medium text-gray-700 mb-2">Logs</h4>
          <div className="bg-gray-900 text-green-400 text-xs font-mono p-3 rounded max-h-32 overflow-y-auto">
            {logs.map((log, index) => (
              <div key={index}>{log}</div>
            ))}
          </div>
        </div>

        {/* Footer */}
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
