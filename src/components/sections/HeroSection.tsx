"use client";

import { motion, Variants } from "framer-motion";
import { FaChevronDown, FaHeart, FaAward, FaUsers } from "react-icons/fa";
import { useContent } from "@/hooks/useContent";
import { HomeContent } from "@/types/content";
import { memo, useCallback, useState } from "react";
import EditableField from "../ui/EditableField";
import EditableImage from "../ui/EditableImage";
import { vercelContentManager } from "@/lib/vercel-content-manager";

const adminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";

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
  const { content, loading, error, refetch } =
    useContent<HomeContent>("home.json");
  const [isEditingBg, setIsEditingBg] = useState(false);

  const handleSave = useCallback(
    async (field: string, newValue: string) => {
      try {
        console.log(`Sauvegarde ${field}:`, newValue);

        const response = await fetch("/api/save-content/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            file: "home",
            field: field,
            value: newValue,
          }),
        });

        if (!response.ok) {
          throw new Error(`Erreur HTTP: ${response.status}`);
        }

        const result = await response.json();
        console.log("✅ Sauvegardé:", result.message);

        if (result.temporaryChange) {
          vercelContentManager.addChange("home", field, newValue);
          console.log("📝 Changement temporaire ajouté au gestionnaire Vercel");
        } else {
          await refetch();
        }


        return true;
      } catch (error) {
        console.error("❌ Erreur lors de la sauvegarde:", error);
        return false;
      }
    },
    [refetch],
  );

  const createFieldSaver = useCallback(
    (field: string) => (newValue: string) => handleSave(field, newValue),
    [handleSave],
  );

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
      className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden"
    >
      {/* Background avec overlay et image */}
      <div className="absolute inset-0 bg-black/60 z-0"></div>
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${content.heroImage || "/default-image.webp"})` }}
      ></div>

      {/* Bouton d'édition du background en mode admin */}
      {adminMode && (
        <div className="absolute top-4 right-4 z-20">
          <button 
            onClick={() => setIsEditingBg(true)}
            className="bg-white text-black px-4 py-2 rounded-lg shadow-lg font-medium hover:bg-gray-100 transition-colors"
          >
            ✏️ Changer l'arrière-plan
          </button>
        </div>
      )}

      {/* Modal d'édition du background */}
      {isEditingBg && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6">
            <h3 className="text-xl font-bold mb-4">Modifier l'image d'arrière-plan</h3>
            <EditableImage
              src={content.heroImage || "/default-image.webp"}
              alt="Background Hero"
              className="w-full h-64 object-cover rounded-lg mb-4"
              placeholder="URL de l'image"
              targetWidth={1200}
              targetHeight={800}
              onImageChange={async (newImageUrl) => {
                await handleSave("heroImage", newImageUrl);
                setIsEditingBg(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Contenu principal */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 z-10">
        <motion.div
          className="flex flex-col items-center text-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div 
            className="max-w-3xl space-y-8"
            variants={itemVariants}
          >
            <motion.div variants={itemVariants}>
              <EditableField
                value={content?.heroTitle || ""}
                onSave={(newValue) => handleSave("heroTitle", newValue)}
                className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 font-display leading-tight"
                placeholder="Titre principal"
              />
              <div className="w-24 h-1 bg-gradient-to-r from-secondary to-white mx-auto mb-8"></div>
            </motion.div>

            <EditableField
              value={content?.heroSubtitle || ""}
              onSave={(newValue) => handleSave("heroSubtitle", newValue)}
              className="text-xl lg:text-2xl text-gray-200 mb-10 max-w-2xl mx-auto leading-relaxed font-light"
              placeholder="Sous-titre"
              multiline
            />

            {/* CTA Principal avec animation de pulsation */}
            <motion.div
              className="flex flex-col sm:flex-row gap-6 justify-center"
              variants={itemVariants}
            >
              <motion.a
                href="#produits"
                className="group relative px-10 py-5 bg-secondary text-white font-bold rounded-full overflow-hidden 
                transition-all duration-300 text-lg hover:scale-105"
                whileTap={{ scale: 0.95 }}
                transition={{
                  scale: { duration: 0.3 },
                  boxShadow: { 
                    duration: 2,
                    repeat: Infinity,
                    repeatType: "reverse"
                  }
                }}
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  Découvrir nos produits 
                  <FaChevronDown className="w-4 h-4 mt-0.5" />
                </span>
                
              </motion.a>
            </motion.div>

            {/* Stats améliorées avec icônes */}
            <motion.div
              className="grid grid-cols-3 gap-8 pt-12 border-t border-white/20 mt-12"
              variants={itemVariants}
            >
              {[
                { icon: <FaAward className="w-8 h-8 mx-auto" />, value: "40+", label: "Années d'expérience" },
                { icon: <FaHeart className="w-8 h-8 mx-auto" />, value: "100%", label: "Halal certifié" },
                { icon: <FaUsers className="w-8 h-8 mx-auto" />, value: "500+", label: "Clients satisfaits" }
              ].map((item, index) => (
                <div key={index} className="text-center">
                  <div className="text-white mb-3">{item.icon}</div>
                  <div className="text-3xl font-bold text-secondary">{item.value}</div>
                  <div className="text-sm text-gray-200 mt-1">{item.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Indicateur de scroll amélioré */}
        <motion.div
          className="absolute bottom-8 left-1/2 transform translate-y-full -translate-x-1/2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          <motion.button
            onClick={scrollToProducts}
            className="flex flex-col items-center text-white group"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            aria-label="Défiler vers la section produits"
          >
            <span className="text-sm font-medium mb-2 group-hover:text-secondary transition-colors duration-300">
              Explorer davantage
            </span>
            <div className="w-10 h-10 border-2 border-white rounded-full flex items-center justify-center group-hover:border-secondary group-hover:bg-secondary group-hover:text-white transition-all duration-300">
              <FaChevronDown className="w-5 h-5" />
            </div>
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
});

HeroSection.displayName = "HeroSection";

export default HeroSection;