'use client';

import { motion } from 'framer-motion';
import { FaChevronDown, FaHeart, FaAward, FaUsers } from 'react-icons/fa';
import { useContent } from '@/hooks/useContent';
import { HomeContent } from '@/types/content';

const HeroSection = () => {
  const { content, loading, error } = useContent<HomeContent>('home.json');

  if (loading) {
    return (
      <section id="accueil" className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-gray-100 pt-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-secondary mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </section>
    );
  }

  if (error || !content) {
    return (
      <section id="accueil" className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-gray-100 pt-20">
        <div className="text-center text-red-600">
          <p>Erreur lors du chargement du contenu</p>
        </div>
      </section>
    );
  }
  return (
    <section id="accueil" className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-gray-100 pt-20 overflow-hidden">
      {/* Texture subtile en arrière-plan */}
      <div className="absolute inset-0 texture-bg opacity-50"></div>
      
      {/* Formes décoratives */}
      <div className="absolute top-20 right-10 w-32 h-32 bg-secondary/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 left-10 w-40 h-40 bg-black/5 rounded-full blur-3xl"></div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Contenu textuel */}
          <motion.div 
            className="text-center lg:text-left space-y-8"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <h1 className="text-5xl lg:text-7xl font-bold text-black mb-6 font-display leading-tight">
                {content.heroTitle}
              </h1>
              <div className="w-24 h-1 bg-gradient-to-r from-secondary to-black mx-auto lg:mx-0 mb-8"></div>
            </motion.div>
            
            <motion.p 
              className="text-xl lg:text-2xl text-gray-600 mb-8 max-w-2xl leading-relaxed font-light"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              {content.heroDescription}
            </motion.p>
            
            <motion.div 
              className="flex flex-col sm:flex-row gap-6 justify-center lg:justify-start"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <motion.a
                href="#produits"
                className="group relative bg-secondary text-white px-10 py-4 rounded-xl font-semibold text-lg text-center overflow-hidden"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="relative z-10">{content.heroButtonText}</span>
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-black to-secondary"
                  initial={{ x: "100%" }}
                  whileHover={{ x: 0 }}
                  transition={{ duration: 0.3 }}
                />
              </motion.a>
              
              <motion.a
                href="#contact"
                className="group border-2 border-secondary text-secondary px-10 py-4 rounded-xl font-semibold text-lg text-center relative overflow-hidden"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="relative z-10 group-hover:text-white transition-colors duration-300">
                  Nous contacter
                </span>
                <motion.div
                  className="absolute inset-0 bg-secondary"
                  initial={{ scale: 0 }}
                  whileHover={{ scale: 1 }}
                  transition={{ duration: 0.3 }}
                />
              </motion.a>
            </motion.div>

            {/* Statistiques/valeurs */}
            <motion.div 
              className="grid grid-cols-3 gap-8 pt-8 border-t border-gray-200"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
            >
              <div className="text-center">
                <div className="text-3xl font-bold text-secondary mb-1">20+</div>
                <div className="text-sm text-gray-600 font-medium">Années d'expérience</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-secondary mb-1">100%</div>
                <div className="text-sm text-gray-600 font-medium">Halal certifié</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-secondary mb-1">Local</div>
                <div className="text-sm text-gray-600 font-medium">Élevages partenaires</div>
              </div>
            </motion.div>
          </motion.div>

          {/* Section visuelle améliorée */}
          <motion.div 
            className="relative"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <div className="relative">
              {/* Card principale */}
              <motion.div 
                className="bg-white rounded-3xl p-8 shadow-elegant border border-gray-100"
                whileHover={{ scale: 1.02, rotate: 1 }}
                transition={{ duration: 0.3 }}
              >
                <div className="text-center space-y-6">
                  <motion.div 
                    className="w-24 h-24 bg-gradient-to-br from-secondary to-black rounded-2xl mx-auto flex items-center justify-center shadow-elegant"
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <FaHeart className="w-12 h-12 text-white" />
                  </motion.div>
                  <div>
                    <h3 className="text-2xl font-bold text-black mb-3 font-display">
                      Qualité Artisanale
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      Sélection rigoureuse et préparation traditionnelle pour des produits d'exception respectant les normes halal
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Cards flottantes */}
              <motion.div 
                className="absolute -top-4 -right-4 bg-secondary text-white p-4 rounded-2xl shadow-elegant"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                <FaAward className="w-6 h-6" />
              </motion.div>

              <motion.div 
                className="absolute -bottom-4 -left-4 bg-black text-white p-4 rounded-2xl shadow-elegant"
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              >
                <FaUsers className="w-6 h-6" />
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Indicateur de scroll amélioré */}
        <motion.div 
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          <motion.a 
            href="#produits" 
            className="flex flex-col items-center text-secondary group"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            aria-label="Défiler vers la section produits"
          >
            <span className="text-sm font-medium mb-2 group-hover:text-black transition-colors duration-300">
              Découvrir
            </span>
            <div className="w-8 h-8 border-2 border-secondary rounded-full flex items-center justify-center group-hover:border-black group-hover:bg-black group-hover:text-white transition-all duration-300">
              <FaChevronDown className="w-4 h-4" />
            </div>
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
