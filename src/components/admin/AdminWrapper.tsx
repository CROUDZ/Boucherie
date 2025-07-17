"use client";

import React, { useState } from "react";
import { PreviewProvider, usePreviewContext } from "@/context/PreviewContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSettings,
  FiX,
  FiEdit,
  FiEye,
  FiDownload,
  FiCheckCircle,
  FiXCircle,
} from "react-icons/fi";
import { trpc } from "@/lib/trpc";

interface AdminWrapperProps {
  children: React.ReactNode;
}

const AdminMenu = () => {
  const [open, setOpen] = useState(false);
  const { previewMode, setPreviewMode } = usePreviewContext();
  const [processStatus, setProcessStatus] = useState<{
    phase: "idle" | "building" | "downloading" | "completed" | "error";
    message: string;
    progress: number;
  }>({
    phase: "idle",
    message: "",
    progress: 0,
  });

  const handleMode = () => {
    setPreviewMode(previewMode === "edit" ? "preview" : "edit");
    setOpen(false);
  };

  const downloadBuildMutation = trpc.admin.downloadBuild.useMutation({
    onMutate: () => {
      setProcessStatus({
        phase: "building",
        message: "Démarrage du build...",
        progress: 10,
      });
    },
    onSuccess: (data) => {
      if (data?.url) {
        // Mise à jour avant le téléchargement
        setProcessStatus({
          phase: "downloading",
          message: "Préparation du téléchargement...",
          progress: 80,
        });

        // Création d'un lien de téléchargement dynamique
        setTimeout(() => {
          const link = document.createElement("a");
          link.href = `${data.url}?t=${new Date().getTime()}`;
          link.setAttribute("download", "build.zip");
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          // Mise à jour après le téléchargement
          setProcessStatus({
            phase: "completed",
            message: "Téléchargement terminé avec succès!",
            progress: 100,
          });
        }, 500);
      } else {
        setProcessStatus({
          phase: "error",
          message: "Aucune URL de téléchargement disponible",
          progress: 0,
        });
      }
    },
    onError: (error) => {
      console.error("Erreur complète:", error);
      setProcessStatus({
        phase: "error",
        message: error.message || "Erreur lors de la création du build",
        progress: 0,
      });
    },
  });

  const handleDownload = async () => {
    setOpen(false);
    setProcessStatus({
      phase: "building",
      message: "Initialisation...",
      progress: 0,
    });

    console.log("Démarrage du téléchargement du build...");

    try {
      await downloadBuildMutation.mutateAsync();
    } catch (error) {
      console.error("Erreur lors du téléchargement du build:", error);
    }
  };

  const resetProcess = () => {
    setProcessStatus({
      phase: "idle",
      message: "",
      progress: 0,
    });
  };

  return (
    <div className="fixed top-5 right-5 z-[1000]">
      <motion.button
        onClick={() => setOpen((v) => !v)}
        className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-lg flex items-center justify-center cursor-pointer border-none"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        animate={{ rotate: open ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 300 }}
        aria-label="Menu administration"
        aria-expanded={open}
      >
        <AnimatePresence mode="wait">
          <motion.span
            key={open ? "close" : "settings"}
            initial={{ opacity: 0, rotate: 90 }}
            animate={{ opacity: 1, rotate: 0 }}
            exit={{ opacity: 0, rotate: -90 }}
            transition={{ duration: 0.15 }}
            className="absolute"
          >
            {open ? <FiX size={24} /> : <FiSettings size={24} />}
          </motion.span>
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="absolute right-0 mt-4 bg-white rounded-xl shadow-xl overflow-hidden min-w-[240px]"
          >
            <div className="py-1">
              <MenuItem
                onClick={handleMode}
                icon={previewMode === "edit" ? FiEye : FiEdit}
                label={`Mode ${previewMode === "edit" ? "visualisation" : "édition"}`}
              />

              <MenuItem
                onClick={handleDownload}
                icon={FiDownload}
                label="Télécharger le build"
              />
            </div>

            <div className="px-4 py-3 bg-gray-50 text-xs text-gray-500 border-t">
              Statut:{" "}
              <span className="font-medium">
                {previewMode === "edit" ? "Édition active" : "Visualisation"}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de progression */}
      <AnimatePresence>
        {processStatus.phase !== "idle" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-[1010] flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl"
            >
              <div className="text-center">
                {processStatus.phase === "building" && (
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <h3 className="text-lg font-medium text-gray-800">
                      Build en cours...
                    </h3>
                  </div>
                )}

                {processStatus.phase === "downloading" && (
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <h3 className="text-lg font-medium text-gray-800">
                      Téléchargement en cours...
                    </h3>
                  </div>
                )}

                {processStatus.phase === "completed" && (
                  <div className="flex flex-col items-center">
                    <FiCheckCircle className="w-16 h-16 text-green-500 mb-4" />
                    <h3 className="text-lg font-medium text-gray-800">
                      Téléchargement terminé!
                    </h3>
                  </div>
                )}

                {processStatus.phase === "error" && (
                  <div className="flex flex-col items-center">
                    <FiXCircle className="w-16 h-16 text-red-500 mb-4" />
                    <h3 className="text-lg font-medium text-gray-800">
                      Erreur survenue
                    </h3>
                  </div>
                )}

                <p className="mt-2 text-gray-600">{processStatus.message}</p>

                {/* Barre de progression */}
                <div className="mt-6 w-full bg-gray-200 rounded-full h-2.5">
                  <motion.div
                    className="bg-indigo-600 h-2.5 rounded-full"
                    initial={{ width: "0%" }}
                    animate={{ width: `${processStatus.progress}%` }}
                    transition={{ duration: 0.5 }}
                  ></motion.div>
                </div>
                <div className="mt-2 text-sm text-gray-500">
                  {processStatus.progress}% complet
                </div>

                {/* Boutons */}
                <div className="mt-6">
                  {processStatus.phase === "error" && (
                    <button
                      onClick={resetProcess}
                      className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition mr-2"
                    >
                      Réessayer
                    </button>
                  )}

                  {(processStatus.phase === "completed" ||
                    processStatus.phase === "error") && (
                    <button
                      onClick={resetProcess}
                      className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition"
                    >
                      Fermer
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface MenuItemProps {
  onClick: () => void;
  icon: React.ElementType;
  label: string;
}

const MenuItem = ({ onClick, icon: Icon, label }: MenuItemProps) => (
  <motion.button
    onClick={onClick}
    className="w-full px-5 py-3 flex items-center gap-3 text-left hover:bg-gray-50 transition-colors duration-200"
    whileHover={{ backgroundColor: "#f9fafb" }}
    whileTap={{ scale: 0.98 }}
  >
    <motion.div
      className="w-8 h-8 rounded-md bg-indigo-50 flex items-center justify-center text-indigo-600"
      whileHover={{ scale: 1.05 }}
    >
      <Icon size={16} />
    </motion.div>
    <span className="flex-1 text-gray-700 font-medium">{label}</span>
  </motion.button>
);

const AdminWrapper = ({ children }: AdminWrapperProps) => {
  return (
    <PreviewProvider>
      <AdminMenu />
      {children}
    </PreviewProvider>
  );
};

export default AdminWrapper;
