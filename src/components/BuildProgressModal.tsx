"use client";

import React, { useState, useEffect, useRef } from "react";

interface BuildStep {
  id: string;
  label: string;
  status: "pending" | "running" | "completed" | "error";
  duration?: number;
  error?: string;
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
    { id: "cleanup", label: "Nettoyage du cache", status: "pending" },
    { id: "sync", label: "Synchronisation du contenu", status: "pending" },
    { id: "build", label: "Build de production", status: "pending" },
    { id: "verify", label: "Vérification des fichiers", status: "pending" },
    { id: "zip", label: "Création de l'archive", status: "pending" },
    {
      id: "download",
      label: "Préparation du téléchargement",
      status: "pending",
    },
  ]);

  const [currentStep, setCurrentStep] = useState(-1);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const logsRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${timestamp}] ${message}`]);
  };

  const updateStep = (
    stepId: string,
    status: BuildStep["status"],
    error?: string,
  ) => {
    setSteps((prev) =>
      prev.map((step) =>
        step.id === stepId
          ? {
              ...step,
              status,
              error,
              duration:
                status === "completed"
                  ? Date.now() - (startTime?.getTime() || 0)
                  : undefined,
            }
          : step,
      ),
    );
  };

  const startBuild = async () => {
    setStartTime(new Date());
    setCurrentStep(0);
    setLogs([]);
    addLog("🚀 Début du processus de build...");

    // Reset tous les steps
    setSteps((prev) => prev.map((step) => ({ ...step, status: "pending" })));

    abortControllerRef.current = new AbortController();

    try {
      // Étape 1: Nettoyage
      setCurrentStep(0);
      updateStep("cleanup", "running");
      addLog("🧹 Nettoyage du cache et des builds précédents...");
      await new Promise((resolve) => setTimeout(resolve, 1000)); // Simulation
      updateStep("cleanup", "completed");

      // Étape 2: Synchronisation
      setCurrentStep(1);
      updateStep("sync", "running");
      addLog("📋 Synchronisation du contenu...");
      await new Promise((resolve) => setTimeout(resolve, 800)); // Simulation
      updateStep("sync", "completed");

      // Étape 3: Build principal
      setCurrentStep(2);
      updateStep("build", "running");
      addLog("🔨 Démarrage du build de production...");

      const response = await fetch("/api/build-download/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        let errorMessage = `Erreur HTTP: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.details || errorData.message || errorMessage;
        } catch (e) {
          // Ignorer l'erreur de parsing
        }
        throw new Error(errorMessage);
      }

      // Parse the JSON response first
      const buildResult = await response.json();

      if (!buildResult.success) {
        throw new Error(
          buildResult.details || buildResult.message || "Build failed",
        );
      }

      updateStep("build", "completed");
      addLog("✅ Build de production terminé avec succès");

      // Étape 4: Vérification
      setCurrentStep(3);
      updateStep("verify", "running");
      addLog("📁 Vérification des fichiers générés...");
      await new Promise((resolve) => setTimeout(resolve, 500));
      updateStep("verify", "completed");

      // Étape 5: Téléchargement de l'archive
      setCurrentStep(4);
      updateStep("zip", "running");
      addLog("🗜️ Téléchargement de l'archive...");

      // Maintenant faire appel à l'API de téléchargement
      const downloadResponse = await fetch("/api/downloads/", {
        method: "GET",
        signal: abortControllerRef.current.signal,
      });

      if (!downloadResponse.ok) {
        throw new Error(`Erreur téléchargement: ${downloadResponse.status}`);
      }

      const blob = await downloadResponse.blob();

      if (blob.size === 0) {
        throw new Error(
          "Le fichier généré est vide. Vérifiez les logs du serveur.",
        );
      }

      updateStep("zip", "completed");
      addLog(`✅ Archive créée (${(blob.size / 1024 / 1024).toFixed(2)} MB)`);

      // Étape 6: Préparation téléchargement
      setCurrentStep(5);
      updateStep("download", "running");
      addLog("📦 Préparation du téléchargement...");

      // Récupérer le nom du fichier
      const contentDisposition = downloadResponse.headers.get(
        "Content-Disposition",
      );
      let filename = `boucherie-build-${new Date().toISOString().slice(0, 16).replace(/[:-]/g, "")}.tar.gz`;
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="(.+)"/);
        if (match) filename = match[1];
      }

      updateStep("download", "completed");
      addLog(`🎉 Build terminé avec succès! Fichier: ${filename}`);

      // Attendre un peu pour que l'utilisateur voie le succès
      await new Promise((resolve) => setTimeout(resolve, 1000));

      onBuildComplete(blob, filename);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Erreur inconnue";
      addLog(`❌ Erreur: ${errorMessage}`);

      // Marquer l'étape courante comme erreur
      if (currentStep >= 0 && currentStep < steps.length) {
        updateStep(steps[currentStep].id, "error", errorMessage);
      }

      onBuildError(errorMessage);
    }
  };

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    addLog("🚫 Build annulé par l'utilisateur");
    onClose();
  };

  // Auto-scroll des logs
  useEffect(() => {
    if (logsRef.current) {
      logsRef.current.scrollTop = logsRef.current.scrollHeight;
    }
  }, [logs]);

  // Démarrer le build quand la modal s'ouvre
  useEffect(() => {
    if (isOpen) {
      startBuild();
    }
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const getStepIcon = (status: BuildStep["status"]) => {
    switch (status) {
      case "pending":
        return "⏳";
      case "running":
        return "🔄";
      case "completed":
        return "✅";
      case "error":
        return "❌";
      default:
        return "⏳";
    }
  };

  const getStepColor = (status: BuildStep["status"]) => {
    switch (status) {
      case "pending":
        return "text-gray-500";
      case "running":
        return "text-blue-600";
      case "completed":
        return "text-green-600";
      case "error":
        return "text-red-600";
      default:
        return "text-gray-500";
    }
  };

  const completedSteps = steps.filter(
    (step) => step.status === "completed",
  ).length;
  const progress = (completedSteps / steps.length) * 100;
  const isCompleted = completedSteps === steps.length;
  const hasError = steps.some((step) => step.status === "error");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl mx-4 max-h-[90vh] overflow-hidden border border-gray-200">
        {/* Header avec gradient */}
        <div className="px-8 py-6 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  🏗️
                </div>
                Build de Production
              </h3>
              <p className="text-blue-100 mt-2 text-sm">
                Génération et optimisation de votre site web
              </p>
            </div>
            {(isCompleted || hasError) && (
              <button
                onClick={onClose}
                className="text-white/80 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-lg"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar améliorée */}
        <div className="px-8 py-6 bg-gradient-to-r from-gray-50 to-blue-50">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-lg font-semibold text-gray-800">
                Progression du Build
              </span>
              <div className="text-sm text-gray-600 mt-1">
                Étape {completedSteps} sur {steps.length} terminée
              </div>
            </div>
            <div className="text-right">
              <span className="text-3xl font-bold text-indigo-600">
                {Math.round(progress)}%
              </span>
              <div className="text-xs text-gray-500 mt-1">
                {isCompleted ? "Terminé" : hasError ? "Erreur" : "En cours"}
              </div>
            </div>
          </div>
          <div className="relative w-full bg-gray-200 rounded-full h-4 overflow-hidden shadow-inner">
            <div
              className={`h-4 rounded-full transition-all duration-700 relative overflow-hidden ${
                hasError
                  ? "bg-gradient-to-r from-red-500 to-red-600"
                  : isCompleted
                    ? "bg-gradient-to-r from-green-500 to-emerald-600"
                    : "bg-gradient-to-r from-blue-500 to-indigo-600"
              }`}
              style={{ width: `${progress}%` }}
            >
              {/* Effet de brillance animé */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Steps avec design amélioré */}
        <div className="px-8 py-6 max-h-80 overflow-y-auto">
          <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="text-xl">⚡</span>
            Étapes de Build
          </h4>
          <div className="space-y-4">
            {steps.map((step, index) => (
              <div
                key={step.id}
                className={`relative flex items-center gap-4 p-4 rounded-xl transition-all duration-300 ${
                  index === currentStep
                    ? "bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 shadow-md scale-[1.02]"
                    : step.status === "completed"
                      ? "bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200"
                      : step.status === "error"
                        ? "bg-gradient-to-r from-red-50 to-pink-50 border border-red-200"
                        : "bg-gray-50 border border-gray-200"
                }`}
              >
                {/* Indicateur de connexion entre étapes */}
                {index < steps.length - 1 && (
                  <div
                    className={`absolute left-6 top-full w-0.5 h-4 ${
                      step.status === "completed"
                        ? "bg-green-300"
                        : "bg-gray-300"
                    }`}
                  ></div>
                )}

                <div className="flex-shrink-0">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg transition-all duration-300 ${
                      step.status === "running"
                        ? "bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg"
                        : step.status === "completed"
                          ? "bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg"
                          : step.status === "error"
                            ? "bg-gradient-to-br from-red-500 to-pink-600 text-white shadow-lg"
                            : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    {step.status === "running" ? (
                      <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <span>{getStepIcon(step.status)}</span>
                    )}
                  </div>
                </div>

                <div className="flex-1">
                  <div
                    className={`font-semibold text-base ${
                      step.status === "running"
                        ? "text-blue-700"
                        : step.status === "completed"
                          ? "text-green-700"
                          : step.status === "error"
                            ? "text-red-700"
                            : "text-gray-600"
                    }`}
                  >
                    {step.label}
                  </div>

                  {step.error && (
                    <div className="text-sm text-red-600 mt-2 p-2 bg-red-50 rounded-lg border border-red-200">
                      ❌ {step.error}
                    </div>
                  )}

                  {step.duration && (
                    <div className="text-sm text-gray-600 mt-1 flex items-center gap-1">
                      <span className="text-green-500">✓</span>
                      Terminé en {(step.duration / 1000).toFixed(1)}s
                    </div>
                  )}

                  {step.status === "running" && (
                    <div className="text-sm text-blue-600 mt-1 flex items-center gap-1">
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                      En cours d'exécution...
                    </div>
                  )}
                </div>

                {index === currentStep && (
                  <div className="absolute -right-1 top-1/2 transform -translate-y-1/2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full animate-ping"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Logs améliorés */}
        <div className="px-8 py-6 border-t border-gray-200 bg-gradient-to-r from-gray-50 to-slate-50">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <span className="text-xl">📋</span>
              Logs de Build
            </h4>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              Temps réel
            </div>
          </div>
          <div
            ref={logsRef}
            className="bg-gray-900 text-green-400 p-4 rounded-xl text-sm font-mono max-h-40 overflow-y-auto shadow-inner border border-gray-700 relative"
          >
            {/* Effet de scanlines pour un look terminal */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-green-500/5 to-transparent pointer-events-none"></div>

            {logs.length === 0 ? (
              <div className="text-gray-500 italic flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                En attente des logs...
              </div>
            ) : (
              logs.map((log, index) => (
                <div
                  key={index}
                  className="mb-2 flex items-start gap-2 animate-in slide-in-from-left duration-300"
                >
                  <span className="text-green-600 text-xs mt-0.5">$</span>
                  <span className="flex-1">{log}</span>
                </div>
              ))
            )}

            {/* Curseur clignotant */}
            <div className="flex items-center gap-1 mt-2">
              <span className="text-green-600 text-xs">$</span>
              <div className="w-2 h-4 bg-green-400 animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Footer amélioré */}
        <div className="px-8 py-6 border-t border-gray-200 bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {startTime && (
                <div className="text-sm text-gray-600 flex items-center gap-2">
                  <span className="text-blue-500">🕐</span>
                  Démarré à {startTime.toLocaleTimeString()}
                </div>
              )}
              {isCompleted && (
                <div className="text-sm text-green-600 flex items-center gap-2">
                  <span className="text-green-500">🎉</span>
                  Build terminé avec succès !
                </div>
              )}
              {hasError && (
                <div className="text-sm text-red-600 flex items-center gap-2">
                  <span className="text-red-500">❌</span>
                  Erreur durant le build
                </div>
              )}
            </div>

            <div className="flex gap-3">
              {!isCompleted && !hasError && (
                <button
                  onClick={handleCancel}
                  className="px-6 py-3 text-gray-600 hover:text-gray-800 text-sm font-medium transition-all duration-200 hover:bg-gray-100 rounded-lg border border-gray-300"
                >
                  Annuler
                </button>
              )}
              {(isCompleted || hasError) && (
                <button
                  onClick={onClose}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg text-sm font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  Fermer
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
