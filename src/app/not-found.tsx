"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { FaHome, FaUtensils } from "react-icons/fa";
import { GiMeat, GiKnifeFork } from "react-icons/gi";

const NotFound = () => {
  return (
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
            <GiKnifeFork className="text-6xl text-red-800 opacity-20" />
          </motion.div>
          <motion.div
            animate={{ rotate: [0, -10, 10, -10, 0] }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatType: "reverse",
              delay: 1,
            }}
          >
            <FaUtensils className="text-6xl text-red-800 opacity-20" />
          </motion.div>
        </motion.div>

        {/* Numéro 404 stylisé */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <h1 className="text-9xl md:text-[12rem] font-bold text-red-800 leading-none">
            4<span className="text-red-600">0</span>4
          </h1>
        </motion.div>

        {/* Message principal */}
        <motion.div
          className="mb-8 space-y-4"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Oups ! Cette page s'est échappée
          </h2>
          <p className="text-lg text-gray-600 max-w-lg mx-auto leading-relaxed">
            Comme une bonne pièce de viande qui a disparu de l'étal, cette page
            semble introuvable. Mais ne vous inquiétez pas, nous avons
            d'excellents produits qui vous attendent !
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
            La qualité ne se perd jamais
          </h3>
          <p className="text-gray-600">
            Tout comme nos viandes sélectionnées avec soin, nous nous assurons
            que chaque page de notre site vous offre la meilleure expérience
            possible.
          </p>
        </motion.div>

        {/* Boutons d'action */}
        <motion.div
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1 }}
        >
          <Link href="/">
            <motion.button
              className="flex items-center space-x-2 bg-red-800 hover:bg-red-900 text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FaHome className="text-lg" />
              <span>Retour à l'accueil</span>
            </motion.button>
          </Link>

          <Link href="/#produits">
            <motion.button
              className="flex items-center space-x-2 bg-white hover:bg-gray-50 text-red-800 border-2 border-red-800 px-8 py-4 rounded-full font-semibold transition-all duration-300 shadow-lg hover:shadow-xl"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FaUtensils className="text-lg" />
              <span>Voir nos produits</span>
            </motion.button>
          </Link>
        </motion.div>

        {/* Liens rapides */}
        <motion.div
          className="mt-12 pt-8 border-t border-gray-200"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.2 }}
        >
          <p className="text-gray-500 mb-4">Ou explorez directement :</p>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <Link
              href="/#accueil"
              className="text-red-700 hover:text-red-800 transition-colors"
            >
              Accueil
            </Link>
            <span className="text-gray-300">•</span>
            <Link
              href="/#produits"
              className="text-red-700 hover:text-red-800 transition-colors"
            >
              Nos Produits
            </Link>
            <span className="text-gray-300">•</span>
            <Link
              href="/#engagements"
              className="text-red-700 hover:text-red-800 transition-colors"
            >
              Nos Engagements
            </Link>
            <span className="text-gray-300">•</span>
            <Link
              href="/#contact"
              className="text-red-700 hover:text-red-800 transition-colors"
            >
              Contact
            </Link>
          </div>
        </motion.div>

        {/* Message de bas de page */}
        <motion.div
          className="mt-8 text-sm text-gray-400"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.4 }}
        >
          <p>
            Boucherie Artisanale Paris - La tradition au service de la qualité
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default NotFound;
