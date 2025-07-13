"use client";

import { Metadata } from "next";
import AdminWrapper from "@/components/admin/AdminWrapper";
import PageContent from "@/components/layout/PageContent";
import React, { useState,useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiLock, FiEye, FiEyeOff, FiArrowRight, FiShield, FiX , FiLogOut} from "react-icons/fi";

const adminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
const adminPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "";

export default function AdminPanel() {
  const [authorized, setAuthorized] = useState(false);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleAuth(e);
    }
  };

  console.log("input:", input);
  console.log("Admin Password:", adminPassword);

  const handleLogout = () => {
    sessionStorage.removeItem("admin-authorized");
    setAuthorized(false);
    setInput("");
  };

  useEffect(() => {
    const savedAuth = sessionStorage.getItem("admin-authorized");
    if (savedAuth === "true") {
      setAuthorized(true);
    }
  }, []);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    setTimeout(() => {
      if (input === adminPassword) {
        setAuthorized(true);
        sessionStorage.setItem("admin-authorized", "true"); // Sauvegarde session
        setError("");
      } else {
        setError("Mot de passe incorrect");
        document.getElementById("password-input")?.animate(
          [
            { transform: "translateX(0)" },
            { transform: "translateX(-8px)" },
            { transform: "translateX(8px)" },
            { transform: "translateX(0)" }
          ],
          { duration: 300 }
        );
      }
      setIsLoading(false);
    }, 800);
  };


  if (adminMode && !authorized) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 to-black p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="bg-gray-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-700"
        >
          <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-6 text-white text-center border-b border-gray-700">
            <div className="flex justify-center mb-4">
              <motion.div
                initial={{ rotate: -10, scale: 0.8 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-full shadow-lg"
              >
                <FiShield size={24} />
              </motion.div>
            </div>
            <motion.h1 
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-2xl font-bold tracking-tight"
            >
              Accès Administrateur
            </motion.h1>
            <motion.p 
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-gray-400 mt-2"
            >
              Authentification requise
            </motion.p>
          </div>

          <div className="p-6">
            {/* Début du formulaire ajouté */}
            <form onSubmit={handleAuth}>
              <div className="mb-4">
                <motion.div
                  id="password-input"
                  className="flex items-center bg-gray-700 rounded-lg px-4 py-3 border border-gray-600 transition-all focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/30"
                  whileHover={{ borderColor: "#4f46e5" }}
                >
                  <FiLock className="text-gray-400 mr-3 flex-shrink-0" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="w-full bg-transparent outline-none focus:outline-none text-white placeholder-gray-500 border-none ring-0"
                    placeholder="Entrez le mot de passe"
                    autoComplete="off"
                    onKeyDown={handleKeyPress}
                    autoFocus
                  />
                  <button 
                    type="button" // Important pour éviter la soumission du formulaire
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-400 hover:text-gray-300 transition-colors p-1"
                  >
                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </motion.div>

              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, height: 0, marginTop: 0 }}
                    animate={{ opacity: 1, height: "auto", marginTop: 8 }}
                    exit={{ opacity: 0, height: 0, marginTop: 0 }}
                    className="text-red-400 text-sm flex items-center"
                  >
                    <FiX className="mr-1" size={14} />
                    <span className="flex-grow">{error}</span>
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleAuth}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white font-medium py-3 rounded-lg flex items-center justify-center group transition-all duration-200 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="h-5 w-5 border-2 border-white border-l-transparent rounded-full"
                />
              ) : (
                <>
                  <span>Connexion</span>
                  <motion.span
                    initial={{ x: -5, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="ml-2 group-hover:translate-x-1 transition-transform"
                  >
                    <FiArrowRight />
                  </motion.span>
                </>
              )}
            </motion.button>
            </form>
          </div>
        </motion.div>
      </div>
    );
  }

  if (adminMode && authorized) {
    return (
      <AdminWrapper>
        {/* Bouton de déconnexion dans le panneau admin */}
        <button 
          onClick={handleLogout}
          className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition-all shadow-lg"
        >
          <FiLogOut />
          Déconnexion
        </button>
        <PageContent />
      </AdminWrapper>
    );
  }
  
  return <PageContent />;
}