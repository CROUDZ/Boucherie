"use client";

import { motion, Variants } from "framer-motion";
import { FaChevronDown, FaHeart, FaAward, FaUsers } from "react-icons/fa";
import { useAdminContent } from "@/hooks/useAdminContent";
import { memo, useCallback } from "react";
import EditableField from "@/components/EditableField";

// Variants d'animation optimisées
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
    },
  },
};

const HeroSection = memo(() => {
  const { content, loading, error, updateField, saveContent, saving } = useAdminContent("home");

  // Fonction de sauvegarde pour les champs
  const handleSaveField = useCallback(async (field: string, value: string) => {
    const newContent = updateField(field, value);
    return await saveContent(newContent);
  }, [updateField, saveContent]);

  // Fonction de scroll optimisée
  const scrollToProducts = useCallback(() => {
    const element = document.getElementById("produits");
    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, []);

  if (loading) {
    return (
      <section
        id="accueil"
        className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-gray-100 pt-20"
      >
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-secondary mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </section>
    );
  }

  if (error || !content) {
    return (
      <section
        id="accueil"
        className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-gray-100 pt-20"
      >
        <div className="text-center text-red-600">
          <p>Erreur lors du chargement du contenu</p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="accueil"
      className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-gray-100 pt-20 overflow-hidden"
    >
      {/* Indicateur de sauvegarde */}
      {saving && (
        <div className="fixed top-20 right-4 z-50 bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg">
          💾 Sauvegarde en cours...
        </div>
      )}

      {/* Texture subtile en arrière-plan */}
      <div className="absolute inset-0 texture-bg opacity-50"></div>

      {/* Formes décoratives */}
      <div className="absolute top-20 right-10 w-32 h-32 bg-secondary/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 left-10 w-40 h-40 bg-black/5 rounded-full blur-3xl"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <motion.div
          className="grid lg:grid-cols-2 gap-16 items-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Contenu textuel */}
          <motion.div
            className="text-center lg:text-left space-y-8"
            variants={itemVariants}
          >
            <motion.div variants={itemVariants}>
              <div className="mb-6">
                <EditableField
                  value={typeof content.heroTitle === 'string' ? content.heroTitle : ''}
                  onSave={(value) => handleSaveField('heroTitle', value)}
                  label="Titre principal"
                  className="text-5xl lg:text-7xl font-bold text-black font-display leading-tight"
                  saving={saving}
                />
              </div>
              <div className="w-24 h-1 bg-gradient-to-r from-secondary to-black mx-auto lg:mx-0 mb-8"></div>
            </motion.div>

            <motion.div
              className="mb-8 max-w-2xl"
              variants={itemVariants}
            >
              <EditableField
                value={typeof content.heroSubtitle === 'string' ? content.heroSubtitle : ''}
                onSave={(value) => handleSaveField('heroSubtitle', value)}
                label="Sous-titre"
                className="text-xl lg:text-2xl text-gray-600 leading-relaxed font-light"
                multiline
                saving={saving}
              />
            </motion.div>

            <motion.div
              className="mb-8 max-w-2xl"
              variants={itemVariants}
            >
              <EditableField
                value={typeof content.heroDescription === 'string' ? content.heroDescription : ''}
                onSave={(value) => handleSaveField('heroDescription', value)}
                label="Description"
                className="text-lg text-gray-600 leading-relaxed"
                multiline
                saving={saving}
              />
            </motion.div>

            <motion.div
              className="flex flex-col sm:flex-row gap-6 justify-center lg:justify-start"
              variants={itemVariants}
            >
              <motion.div
                className="mb-4"
              >
                <EditableField
                  value={typeof content.heroButtonText === 'string' ? content.heroButtonText : 'Nos Produits'}
                  onSave={(value) => handleSaveField('heroButtonText', value)}
                  label="Texte du bouton"
                  className="text-center"
                  saving={saving}
                />
              </motion.div>
              <motion.a
                href="#produits"
                className="group relative px-8 py-4 bg-secondary text-white font-semibold rounded-full overflow-hidden transition-all duration-300 hover:bg-black focus:ring-4 focus:ring-secondary/20 inline-block"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="relative z-10">{typeof content.heroButtonText === 'string' ? content.heroButtonText : 'Nos Produits'}</span>
                <div className="absolute inset-0 bg-black transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
              </motion.a>

              <motion.a
                href="#contact"
                className="group px-8 py-4 border-2 border-black text-black font-semibold rounded-full transition-all duration-300 hover:bg-black hover:text-white focus:ring-4 focus:ring-black/20"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Nous Contacter
              </motion.a>
            </motion.div>

            {/* Stats rapides */}
            <motion.div
              className="grid grid-cols-3 gap-8 pt-8 border-t border-gray-200"
              variants={itemVariants}
            >
              <div className="text-center lg:text-left">
                <div className="text-3xl font-bold text-secondary">40+</div>
                <div className="text-sm text-gray-600">Années d'expérience</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-3xl font-bold text-secondary">100%</div>
                <div className="text-sm text-gray-600">Halal certifié</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-3xl font-bold text-secondary">500+</div>
                <div className="text-sm text-gray-600">Clients satisfaits</div>
              </div>
            </motion.div>
          </motion.div>

          {/* Visuel */}
          <motion.div className="relative" variants={itemVariants}>
            {/* Image principale avec overlay interactif */}
            <div className="relative overflow-hidden rounded-3xl shadow-elegant">
              <div className="aspect-[4/5] bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <div className="w-16 h-16 bg-secondary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FaHeart className="w-8 h-8" />
                  </div>
                  <p className="text-lg font-medium">Image principale</p>
                  <p className="text-sm">Boucherie de qualité</p>
                </div>
              </div>

              {/* Overlay interactif */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-8"
                whileHover={{ opacity: 1 }}
              >
                <motion.div
                  className="text-white text-center"
                  initial={{ y: 20, opacity: 0 }}
                  whileHover={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <h3 className="text-xl font-semibold mb-2">
                    Tradition & Excellence
                  </h3>
                  <p className="text-sm opacity-90">Depuis 1985</p>
                </motion.div>
              </motion.div>
            </div>

            {/* Badges flottants */}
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
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1,
              }}
            >
              <FaUsers className="w-6 h-6" />
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Indicateur de scroll amélioré */}
        <motion.div
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          <motion.button
            onClick={scrollToProducts}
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
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
});

HeroSection.displayName = "HeroSection";

export default HeroSection;
