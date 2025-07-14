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
  FiCode,
} from "react-icons/fi";
import { trpc } from "@/lib/trpc"

interface AdminWrapperProps {
  children: React.ReactNode;
}

const AdminMenu = () => {
  const [open, setOpen] = useState(false);
  const { previewMode, setPreviewMode } = usePreviewContext();

  const handleMode = () => {
    setPreviewMode(previewMode === "edit" ? "preview" : "edit");
    setOpen(false);
  };

  const downloadBuildMutation = trpc.admin.downloadBuild.useMutation({
    onSuccess: (data) => {
      if (data?.url) {
        // Création d'un lien de téléchargement dynamique
        const link = document.createElement('a');
        link.href = data.url;
        
        // Ajout d'un timestamp pour éviter le cache
        link.href = `${data.url}?t=${new Date().getTime()}`;
        
        link.setAttribute('download', 'build.zip');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      setOpen(false);
    },
    onError: (error) => {
      console.error("Erreur lors du téléchargement du build :", error);
      alert("Erreur lors du téléchargement du build");
    },
  });

  const handleDownload = async () => {
    try {
      // Lancer la requête tRPC
      const res = await downloadBuildMutation.mutateAsync();

      console.log(res);

      setOpen(false);
    } catch (error) {
      console.error("Erreur lors du téléchargement du build :", error);
      alert("Erreur lors du téléchargement du build");
    }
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
    </div>
  );
}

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
}

export default AdminWrapper;