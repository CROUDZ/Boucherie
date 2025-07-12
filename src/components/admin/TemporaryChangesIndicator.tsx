"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaCloud, FaInfoCircle, FaTimes } from "react-icons/fa";
import { vercelContentManager } from "@/lib/vercel-content-manager";

interface TemporaryChangesIndicatorProps {
  className?: string;
}

export default function TemporaryChangesIndicator({ 
  className = "" 
}: TemporaryChangesIndicatorProps) {
  const [changes, setChanges] = useState(new Map());
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const unsubscribe = vercelContentManager.subscribe((newChanges) => {
      setChanges(new Map(newChanges));
      setIsVisible(newChanges.size > 0);
    });

    // Initialiser avec les changements existants
    if (vercelContentManager.hasChanges()) {
      setIsVisible(true);
    }

    return unsubscribe;
  }, []);

  // Obtenir un résumé des changements
  const changesSummary = vercelContentManager.getChangesSummary();
  const totalChanges = Array.from(changes.values()).length;

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className={`fixed bottom-4 right-4 z-50 ${className}`}
      >
        <div className="bg-blue-600 text-white p-4 rounded-lg shadow-lg border border-blue-500 max-w-sm">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2 flex-1">
              <FaCloud className="text-blue-200 flex-shrink-0" />
              <div className="min-w-0">
                <h4 className="font-semibold text-sm">
                  Changements temporaires
                </h4>
                <p className="text-blue-100 text-xs">
                  {totalChanges} modification{totalChanges > 1 ? 's' : ''} en attente
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-1 ml-2">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="text-blue-200 hover:text-white transition-colors p-1"
                title="Voir les détails"
              >
                <FaInfoCircle className="w-4 h-4" />
              </button>
              
              <button
                onClick={() => setIsVisible(false)}
                className="text-blue-200 hover:text-white transition-colors p-1"
                title="Masquer"
              >
                <FaTimes className="w-4 h-4" />
              </button>
            </div>
          </div>

          <AnimatePresence>
            {showDetails && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 pt-3 border-t border-blue-500"
              >
                <div className="space-y-2">
                  {changesSummary.map(({ file, changes: count }) => (
                    <div key={file} className="flex justify-between text-xs">
                      <span className="text-blue-100 capitalize">
                        {file.replace('.json', '')}
                      </span>
                      <span className="text-blue-200">
                        {count} modification{count > 1 ? 's' : ''}
                      </span>
                    </div>
                  ))}
                </div>
                
                <div className="mt-3 p-2 bg-blue-700 rounded text-xs text-blue-100">
                  <p className="mb-1">
                    <strong>Sur Vercel :</strong> Vos modifications sont visibles immédiatement 
                    mais temporaires.
                  </p>
                  <p>
                    Utilisez le bouton "Générer site statique" pour les rendre permanentes.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
