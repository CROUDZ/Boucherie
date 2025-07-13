"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaBars, FaTimes } from "react-icons/fa";
import { useContent } from "@/hooks/useContent";
import { useAdmin } from "@/contexts/AdminContext";
import EditableField from "../ui/EditableField";
import EditableImage from "../ui/EditableImage";
import { vercelContentManager } from "@/lib/vercel-content-manager";

interface MenuItem {
  label: string;
  href: string;
}

interface HeaderContent {
  image?: string;
  title?: string;
  subtitle?: string;
}

const defaultMenuItems: MenuItem[] = [
  { label: "Accueil", href: "#accueil" },
  { label: "Produits", href: "#produits" },
  { label: "Engagements", href: "#engagements" },
  { label: "Galerie", href: "#galerie" },
  { label: "Contact", href: "#contact" },
];

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Synchronisation avec header.json
  const { content, loading, error, refetch } =
    useContent<HeaderContent>("header.json");
  const { setHasUnsavedChanges, setLastSaved } = useAdmin();

  const handleSave = async (field: string, newValue: string) => {
    try {
      const response = await fetch("/api/save-content/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          file: "header", // Sauvegarde dans header.json
          field: field,
          value: newValue,
        }),
      });

      if (response.ok) {
        const result = await response.json();

        // Si c'est Vercel (changement temporaire), ajouter au gestionnaire temporaire
        if (result.temporaryChange) {
          vercelContentManager.addChange("home", field, newValue);
          console.log("📝 Changement temporaire ajouté au gestionnaire Vercel");
        } else {
          // Recharger le contenu après sauvegarde réussie (développement local)
          await refetch();
        }

        setHasUnsavedChanges(false);
        setLastSaved(new Date());
        return true;
      } else {
        console.error(`❌ Erreur lors de la sauvegarde de ${field}`);
        return false;
      }
    } catch (error) {
      console.error(`❌ Erreur lors de la sauvegarde de ${field}:`, error);
      return false;
    }
  };

  // Gestion de l'effet de scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-sm shadow-elegant py-2"
          : "bg-white/90 backdrop-blur-sm py-4"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 w-full">
          {/* Logo et nom - Design amélioré */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-secondary to-black rounded-xl flex items-center justify-center shadow-elegant">
                <EditableImage
                  src={content?.image || "/default-image.webp"}
                  alt="Boucherie artisanale"
                  className="w-full h-full object-cover"
                  placeholder="Changer l'image hero"
                  targetWidth={400}
                  targetHeight={300}
                  onImageChange={async (newImageUrl) => {
                    await handleSave("image", newImageUrl);
                  }}
                />
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-secondary rounded-full"></div>
            </div>
            <div>
              <h1 className="text-xl lg:text-2xl font-bold text-black font-display">
                <EditableField
                  value={content?.title || "Boucherie"}
                  onSave={(newValue) => handleSave("title", newValue)}
                  className="text-xl lg:text-2xl font-bold text-black font-display"
                  placeholder="Nom de la marque"
                />
              </h1>
              <p className="text-sm text-secondary font-medium -mt-1">
                <EditableField
                  value={content?.subtitle || "Artisanale"}
                  onSave={(newValue) => handleSave("subtitle", newValue)}
                  className="text-sm text-secondary font-medium -mt-1"
                  placeholder="Sous-titre de la marque"
                />
              </p>
            </div>
          </div>

          {/* Menu desktop - Design amélioré */}
          <nav
            className="hidden lg:flex space-x-1"
            role="navigation"
            aria-label="Menu principal"
          >
            {defaultMenuItems.map((item, index) => (
              <motion.div
                key={item.label}
                className="relative"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <a
                  href={item.href}
                  className="text-gray-700 hover:text-secondary transition-all duration-300 font-medium px-4 py-2 rounded-lg hover:bg-gray-50 relative overflow-hidden group"
                  aria-label={`Aller à la section ${item.label}`}
                >
                  <span className="relative z-10">{item.label}</span>
                  <motion.div
                    className="absolute inset-0 bg-secondary/10 rounded-lg"
                    initial={{ scale: 0, opacity: 0 }}
                    whileHover={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                </a>
              </motion.div>
            ))}
          </nav>

          {/* Menu mobile burger - Design amélioré */}
          <motion.button
            className="lg:hidden p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors duration-300"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={isMenuOpen}
            whileTap={{ scale: 0.95 }}
          >
            <motion.div
              animate={{ rotate: isMenuOpen ? 180 : 0 }}
              transition={{ duration: 0.3 }}
            >
              {isMenuOpen ? (
                <FaTimes size={24} className="text-secondary" />
              ) : (
                <FaBars size={24} className="text-gray-700" />
              )}
            </motion.div>
          </motion.button>
        </div>

        {/* Menu mobile - Design amélioré */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -20 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -20 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="lg:hidden mt-4 bg-white/95 backdrop-blur-sm rounded-2xl shadow-elegant overflow-hidden border border-gray-100"
            >
              <div className="py-4 px-2 space-y-1">
                {defaultMenuItems.map((item, index) => (
                  <motion.a
                    key={item.label}
                    href={item.href}
                    className="block py-4 px-6 text-gray-700 hover:text-white hover:bg-secondary rounded-xl transition-all duration-300 font-medium relative overflow-hidden group"
                    onClick={() => setIsMenuOpen(false)}
                    aria-label={`Aller à la section ${item.label}`}
                    initial={{ opacity: 0}}
                    animate={{ opacity: 1}}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <span className="relative z-10">{item.label}</span>
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-secondary to-black rounded-xl"
                      initial={{ x: "-100%" }}
                      whileHover={{ x: 0 }}
                      transition={{ duration: 0.3 }}
                    />
                  </motion.a>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
};

export default Header;
