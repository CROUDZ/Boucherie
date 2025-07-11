"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { FaHome, FaTools } from "react-icons/fa";
import { GiMeat } from "react-icons/gi";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log l'erreur pour le debugging
    console.error("Global error:", error);
  }, [error]);

  return (
    <html>
      <body>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
          <motion.div
            className="max-w-2xl w-full text-center"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Icônes décoratives */}
            <motion.div
              className="flex justify-center space-x-8 mb-8"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <motion.div
                animate={{ rotate: [0, -10, 10, -10, 0] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
              >
                <GiMeat className="text-6xl text-red-800 opacity-20" />
              </motion.div>
              <motion.div
                animate={{ rotate: [0, -10, 10, -10, 0] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  repeatType: "reverse",
                  delay: 0.5,
                }}
              >
                <FaTools className="text-6xl text-red-800 opacity-20" />
              </motion.div>
            </motion.div>

            {/* Message principal */}
            <motion.div
              className="mb-8 space-y-4"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                Une erreur est survenue
              </h2>
              <p className="text-lg text-gray-600 max-w-lg mx-auto leading-relaxed">
                Nous nous excusons pour cette interruption. Notre équipe
                technique a été notifiée et travaille à résoudre ce problème.
              </p>
            </motion.div>

            {/* Message avec thème boucherie */}
            <motion.div
              className="bg-white rounded-2xl p-8 shadow-xl border border-gray-200 mb-8"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
            >
              <div className="flex items-center justify-center mb-4">
                <div className="bg-red-100 p-3 rounded-full">
                  <GiMeat className="text-3xl text-red-800" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                Un petit incident technique
              </h3>
              <p className="text-gray-600">
                Comme pour préparer les meilleures viandes, parfois il faut un
                peu de patience. Nous réglons ce problème technique au plus
                vite.
              </p>
            </motion.div>

            {/* Boutons d'action */}
            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1 }}
            >
              <motion.button
                onClick={reset}
                className="flex items-center space-x-2 bg-red-800 hover:bg-red-900 text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <FaTools className="text-lg" />
                <span>Réessayer</span>
              </motion.button>

              <Link href="/">
                <motion.button
                  className="flex items-center space-x-2 bg-white hover:bg-gray-50 text-red-800 border-2 border-red-800 px-8 py-4 rounded-full font-semibold transition-all duration-300 shadow-lg hover:shadow-xl"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FaHome className="text-lg" />
                  <span>Retour à l'accueil</span>
                </motion.button>
              </Link>
            </motion.div>

            {/* Message de bas de page */}
            <motion.div
              className="mt-8 text-sm text-gray-400"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 1.4 }}
            >
              <p>
                Boucherie Artisanale Paris - La tradition au service de la
                qualité
              </p>
            </motion.div>
          </motion.div>
        </div>
      </body>
    </html>
  );
}
