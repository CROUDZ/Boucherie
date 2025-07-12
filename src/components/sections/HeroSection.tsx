"use client";

import { motion, Variants } from "framer-motion";
import { FaChevronDown, FaHeart, FaAward, FaUsers } from "react-icons/fa";
import { useContent } from "@/hooks/useContent";
import { useAdmin } from "@/contexts/AdminContext";
import { HomeContent } from "@/types/content";
import { memo, useCallback } from "react";
import EditableField from "../ui/EditableField";
import EditableImage from "../ui/EditableImage";
import { vercelContentManager } from "@/lib/vercel-content-manager";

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
  const { setHasUnsavedChanges, setLastSaved } = useAdmin();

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

        // Si c'est Vercel (changement temporaire), ajouter au gestionnaire temporaire
        if (result.temporaryChange) {
          vercelContentManager.addChange("home", field, newValue);
          console.log("📝 Changement temporaire ajouté au gestionnaire Vercel");
        } else {
          // Recharger le contenu après sauvegarde réussie (développement local)
          await refetch();
        }

        // Notifier le système admin que la sauvegarde est terminée
        setHasUnsavedChanges(false);
        setLastSaved(new Date());

        return true;
      } catch (error) {
        console.error("❌ Erreur lors de la sauvegarde:", error);
        return false;
      }
    },
    [refetch, setHasUnsavedChanges, setLastSaved],
  );

  // Wrapper pour EditableField qui gère le champ
  const createFieldSaver = useCallback(
    (field: string) => (newValue: string) => handleSave(field, newValue),
    [handleSave],
  );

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
              <EditableField
                value={content?.heroTitle || ""}
                onSave={(newValue) => handleSave("heroTitle", newValue)}
                className="text-5xl lg:text-7xl font-bold text-black mb-6 font-display leading-tight"
                placeholder="Titre principal"
              />
              <div className="w-24 h-1 bg-gradient-to-r from-secondary to-black mx-auto lg:mx-0 mb-8"></div>
            </motion.div>

            <EditableField
              value={content?.heroSubtitle || ""}
              onSave={(newValue) => handleSave("heroSubtitle", newValue)}
              className="text-xl lg:text-2xl text-gray-600 mb-8 max-w-2xl leading-relaxed font-light"
              placeholder="Sous-titre"
              multiline
            />

            <motion.div
              className="flex flex-col sm:flex-row gap-6 justify-center lg:justify-start"
              variants={itemVariants}
            >
              <motion.a
                href="#produits"
                className="group relative px-8 py-4 bg-secondary text-white font-semibold rounded-full overflow-hidden transition-all duration-300 hover:bg-black focus:ring-4 focus:ring-secondary/20"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="relative z-10">Nos Produits</span>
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
              <EditableImage
                src={content.heroImage || "/default-image.webp"}
                alt="Boucherie artisanale"
                className="w-full h-full object-cover"
                placeholder="Changer l'image hero"
                targetWidth={400}
                targetHeight={300}
                onImageChange={async (newImageUrl) => {
                  await handleSave("heroImage", newImageUrl);
                }}
              />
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
