"use client";

import { motion } from "framer-motion";
import {
  FaStore,
  FaCut,
  FaUserCheck,
  FaCarrot,
  FaDrumstickBite,
  FaShoppingCart,
  FaUtensils,
  FaStar,
  FaCamera,
} from "react-icons/fa";
import { useState } from "react";
import { useContent } from "@/hooks/useContent";
import { useAdmin } from "@/contexts/AdminContext";
import EditableField from "../ui/EditableField";
import EditableImage from "../ui/EditableImage";

interface GalleryImage {
  id: number;
  alt: string;
  icon: React.ComponentType<{ className?: string }>;
  category: string;
  description: string;
  gradient: string;
  src?: string;
}

interface GalleryContent {
  title?: string;
  subtitle?: string;
  description?: string;
  images?: Array<{
    src: string;
    alt: string;
    category: string;
    description: string;
  }>;
}

const GallerySection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const { content, loading, error, refetch } =
    useContent<GalleryContent>("home.json");
  const { setHasUnsavedChanges, setLastSaved } = useAdmin();

  const handleSave = async (field: string, newValue: string) => {
    try {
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

      if (response.ok) {
        setHasUnsavedChanges(false);
        setLastSaved(new Date());
        await refetch();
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

  // Images avec descriptions et gradients améliorés
  const galleryImages: GalleryImage[] = [
    {
      id: 1,
      alt: "Vitrine de la boucherie",
      icon: FaStore,
      category: "boutique",
      description: "Notre belle vitrine accueillante",
      gradient: "from-blue-600 to-purple-600",
    },
    {
      id: 2,
      alt: "Viandes fraîches premium",
      icon: FaCut,
      category: "viandes",
      description: "Sélection de viandes de première qualité",
      gradient: "from-red-600 to-pink-600",
    },
    {
      id: 3,
      alt: "Maître boucher au travail",
      icon: FaUserCheck,
      category: "savoir-faire",
      description: "L'art de la découpe traditionnelle",
      gradient: "from-secondary to-red-700",
    },
    {
      id: 4,
      alt: "Charcuteries artisanales",
      icon: FaCarrot,
      category: "charcuterie",
      description: "Nos spécialités faites maison",
      gradient: "from-orange-600 to-yellow-600",
    },
    {
      id: 5,
      alt: "Volailles fermières",
      icon: FaDrumstickBite,
      category: "volailles",
      description: "Élevage au grain, qualité supérieure",
      gradient: "from-amber-600 to-orange-600",
    },
    {
      id: 6,
      alt: "Ambiance de notre boutique",
      icon: FaShoppingCart,
      category: "boutique",
      description: "Un accueil chaleureux et professionnel",
      gradient: "from-green-600 to-teal-600",
    },
    {
      id: 7,
      alt: "Préparation artisanale",
      icon: FaUtensils,
      category: "savoir-faire",
      description: "Techniques transmises de père en fils",
      gradient: "from-indigo-600 to-blue-600",
    },
    {
      id: 8,
      alt: "Certification qualité",
      icon: FaStar,
      category: "viandes",
      description: "Garantie halal et traçabilité",
      gradient: "from-yellow-600 to-red-600",
    },
  ];

  const categories = [
    { id: "all", label: "Tout voir", count: galleryImages.length },
    {
      id: "viandes",
      label: "Viandes",
      count: galleryImages.filter((img) => img.category === "viandes").length,
    },
    {
      id: "charcuterie",
      label: "Charcuterie",
      count: galleryImages.filter((img) => img.category === "charcuterie")
        .length,
    },
    {
      id: "volailles",
      label: "Volailles",
      count: galleryImages.filter((img) => img.category === "volailles").length,
    },
    {
      id: "savoir-faire",
      label: "Savoir-faire",
      count: galleryImages.filter((img) => img.category === "savoir-faire")
        .length,
    },
    {
      id: "boutique",
      label: "Boutique",
      count: galleryImages.filter((img) => img.category === "boutique").length,
    },
  ];

  const filteredImages =
    selectedCategory === "all"
      ? galleryImages
      : galleryImages.filter((image) => image.category === selectedCategory);

  return (
    <section
      id="galerie"
      className="section-padding bg-gradient-to-br from-gray-50 via-white to-gray-100 relative overflow-hidden"
      aria-label="Galerie photos de la boucherie"
    >
      {/* Éléments décoratifs */}
      <div className="absolute top-20 right-10 w-32 h-32 bg-secondary/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 left-10 w-40 h-40 bg-black/5 rounded-full blur-3xl"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête de section amélioré */}
        <motion.div
          className="text-center mb-20"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            className="inline-flex items-center bg-secondary/10 text-secondary px-6 py-2 rounded-full font-medium mb-6"
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <FaCamera className="mr-2" />
            Découvrez notre univers
          </motion.div>

          <h2 className="section-title">
            <EditableField
              value={(content as any)?.galleryTitle || "Notre Galerie"}
              onSave={(newValue) => handleSave("galleryTitle", newValue)}
              className="section-title"
              placeholder="Titre de la galerie"
            />
          </h2>

          <div className="w-24 h-1 bg-gradient-to-r from-secondary to-black mx-auto mb-8"></div>

          <p className="section-subtitle">
            <EditableField
              value={
                (content as any)?.galleryDescription ||
                "Plongez dans l'univers de notre boucherie artisanale et découvrez notre savoir-faire traditionnel à travers ces moments capturés"
              }
              onSave={(newValue) => handleSave("galleryDescription", newValue)}
              className="section-subtitle"
              placeholder="Description de la galerie"
              multiline
            />
          </p>
        </motion.div>

        {/* Filtres de catégories améliorés */}
        <motion.div
          className="flex flex-wrap justify-center gap-3 mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {categories.map((category, index) => (
            <motion.button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`group relative px-6 py-3 rounded-2xl font-semibold transition-all duration-300 overflow-hidden ${
                selectedCategory === category.id
                  ? "text-white shadow-elegant"
                  : "bg-white text-gray-700 hover:bg-gray-50 shadow-soft"
              }`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              aria-pressed={selectedCategory === category.id}
            >
              {selectedCategory === category.id && (
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-secondary to-black"
                  layoutId="activeCategory"
                  transition={{ duration: 0.3 }}
                />
              )}
              <span className="relative z-10 flex items-center space-x-2">
                <span>{category.label}</span>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    selectedCategory === category.id
                      ? "bg-white/20 text-white"
                      : "bg-secondary/10 text-secondary"
                  }`}
                >
                  {category.count}
                </span>
              </span>
            </motion.button>
          ))}
        </motion.div>

        {/* Grille d'images améliorée */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-16"
          layout
        >
          {filteredImages.map((image, index) => {
            const IconComponent = image.icon;
            return (
              <motion.div
                key={image.id}
                className="group relative aspect-square bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-elegant cursor-pointer"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -8 }}
                layout
                role="button"
                aria-label={`Voir l'image: ${image.alt}`}
                tabIndex={0}
              >
                {/* Gradient de fond */}
                <motion.div
                  className={`absolute inset-0 bg-gradient-to-br ${image.gradient} opacity-90`}
                  whileHover={{ scale: 1.1 }}
                  transition={{ duration: 0.4 }}
                />

                {/* Contenu principal */}
                <div className="relative z-10 h-full flex flex-col items-center justify-center text-white p-6">
                  <motion.div
                    className="mb-4"
                    whileHover={{ scale: 1.2, rotate: 10 }}
                    transition={{ duration: 0.3 }}
                  >
                    <IconComponent className="w-16 h-16" aria-hidden="true" />
                  </motion.div>

                  <h3 className="text-lg font-bold mb-2 text-center">
                    {image.alt}
                  </h3>

                  <p className="text-sm text-center opacity-90 group-hover:opacity-100 transition-opacity duration-300">
                    {image.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Section de call-to-action améliorée */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <div className="bg-white rounded-3xl p-8 lg:p-12 shadow-elegant border border-gray-100">
            <motion.div
              className="w-20 h-20 bg-gradient-to-br from-secondary to-black rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-elegant"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <FaCamera className="w-10 h-10 text-white" />
            </motion.div>

            <h3 className="text-3xl lg:text-4xl font-bold mb-6 font-display text-black">
              Venez Découvrir <span className="text-secondary">En Réel</span>
            </h3>

            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Ces images ne représentent qu'un aperçu de notre passion. Venez
              découvrir nos produits directement en boutique et laissez-vous
              séduire par la qualité de notre savoir-faire artisanal !
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.a
                href="#contact"
                className="btn-primary"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Nous rendre visite
              </motion.a>

              <motion.a
                href="#produits"
                className="btn-outline"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Voir nos produits
              </motion.a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default GallerySection;
