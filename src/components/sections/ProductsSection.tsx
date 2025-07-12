"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  FaHeart,
  FaDrumstickBite,
  FaCut,
  FaUtensils,
  FaCertificate,
} from "react-icons/fa";
import { useContent } from "@/hooks/useContent";
import { ProductsContent } from "@/types/content";
import { useAdmin } from "@/contexts/AdminContext";
import EditableImage from "../ui/EditableImage";
import { vercelContentManager } from "@/lib/vercel-content-manager";

interface Product {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  features: string[];
  color: string;
}

const ProductsSection = () => {
  const [showSuccessMessage, setShowSuccessMessage] = useState<string | null>(
    null,
  );

  const { content, loading, error, refetch } =
    useContent<ProductsContent>("products.json");
  const { setHasUnsavedChanges, setLastSaved } = useAdmin();

  const handleSave = async (field: string, newValue: string) => {
    try {
      console.log(`Sauvegarde ${field}:`, newValue);

      const response = await fetch("/api/save-content/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          file: "products",
          field: field,
          value: newValue,
        }),
      });

      const result = await response.json();
      console.log("Réponse API:", result);

      if (response.ok) {
        // Si c'est Vercel (changement temporaire), ajouter au gestionnaire temporaire
        if (result.temporaryChange) {
          vercelContentManager.addChange("products", field, newValue);
          console.log("📝 Changement temporaire ajouté au gestionnaire Vercel");
        } else {
          // Recharger le contenu après sauvegarde réussie (développement local)
          await refetch();
        }

        setHasUnsavedChanges(false);
        setLastSaved(new Date());
        console.log(`✅ ${field} sauvegardé avec succès`);
        return true;
      } else {
        console.error(`❌ Erreur lors de la sauvegarde de ${field}:`, result);
        alert(`Erreur: ${result.error || "Erreur inconnue"}`);
        return false;
      }
    } catch (error) {
      console.error(`❌ Erreur lors de la sauvegarde de ${field}:`, error);
      alert(`Erreur lors de la sauvegarde: ${error}`);
      return false;
    }
  };

  // Icônes et couleurs par défaut
  const defaultIcons = [FaHeart, FaDrumstickBite, FaCut, FaUtensils];
  const defaultColors = [
    "from-red-500/10 to-secondary/10",
    "from-yellow-500/10 to-orange-500/10",
    "from-blue-500/10 to-cyan-500/10",
    "from-green-500/10 to-emerald-500/10",
  ];

  if (loading) {
    return (
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </section>
    );
  }

  if (error || !content) {
    return (
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 text-center text-red-600">
          <p>Erreur lors du chargement du contenu</p>
        </div>
      </section>
    );
  }

  const products: Product[] = content.items.map((item, index) => ({
    title: item.name,
    description: item.description,
    icon: defaultIcons[index % defaultIcons.length],
    features: [item.price, "Qualité premium", "Fraîcheur garantie"],
    color: defaultColors[index % defaultColors.length],
  }));

  return (
    <section id="produits" className="section-padding bg-white relative">
      {/* Message de succès */}
      {showSuccessMessage && (
        <div className="fixed top-20 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg animate-bounce">
          <div className="flex items-center gap-2">
            <span className="text-xl">✅</span>
            <span className="font-medium">{showSuccessMessage}</span>
          </div>
        </div>
      )}

      {/* Texture de fond */}
      <div className="absolute inset-0 texture-bg opacity-30"></div>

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
            <FaCertificate className="mr-2" />
            Nos Spécialités
          </motion.div>

          <h2 className="section-title">{content.title}</h2>

          <div className="w-24 h-1 bg-gradient-to-r from-secondary to-black mx-auto mb-8"></div>

          <p className="section-subtitle">{content.description}</p>
        </motion.div>

        {/* Grille de produits améliorée */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {products.map((product, index) => (
            <motion.div
              key={index}
              className="group"
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <motion.div
                className="card p-8 h-full relative overflow-hidden bg-white"
                whileHover={{ y: -8 }}
                transition={{ duration: 0.3 }}
              >
                {/* Gradient de fond animé */}
                <motion.div
                  className={`absolute inset-0 bg-gradient-to-br ${product.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                />

                <div className="relative z-10 text-center h-full flex flex-col">
                  {/* Image du produit ou icône */}
                  <div className="mb-6 mx-auto">
                    <div className="w-32 h-32 rounded-2xl overflow-hidden shadow-elegant group-hover:shadow-strong transition-shadow duration-300">
                      <EditableImage
                        src={
                          content.items[index]?.image || "/default-image.webp"
                        }
                        alt={product.title}
                        className="w-full h-full object-cover"
                        placeholder={`Modifier l'image de ${product.title}`}
                        targetWidth={320}
                        targetHeight={320}
                        onImageChange={async (newImageUrl) => {
                          console.log(
                            "🔄 Callback onImageChange appelé avec:",
                            newImageUrl,
                          );
                          try {
                            // Mise à jour de l'image du produit spécifique
                            const updatedItems = [...content.items];
                            if (!updatedItems[index]) {
                              // Si l'item n'existe pas, créer un objet avec toutes les propriétés requises
                              updatedItems[index] = {
                                name: product.title,
                                description: product.description,
                                price:
                                  product.features[0] || "Prix sur demande",
                                image: newImageUrl,
                              };
                            } else {
                              // Si l'item existe, conserver toutes ses propriétés et mettre à jour seulement l'image
                              updatedItems[index] = {
                                ...updatedItems[index],
                                image: newImageUrl,
                              };
                            }
                            const success = await handleSave(
                              `items`,
                              JSON.stringify(updatedItems),
                            );
                            if (success) {
                              console.log(
                                "✅ Sauvegarde réussie pour l'image du produit",
                                index,
                              );
                              setShowSuccessMessage(
                                `Image du produit "${product.title}" mise à jour avec succès!`,
                              );
                              setTimeout(
                                () => setShowSuccessMessage(null),
                                3000,
                              );
                            }
                          } catch (error) {
                            console.error(
                              "❌ Erreur lors de la sauvegarde:",
                              error,
                            );
                            alert("Erreur lors de la sauvegarde de l'image");
                          }
                        }}
                      />
                    </div>
                  </div>
                  <motion.div
                    className="mb-6 text-secondary mx-auto"
                    whileHover={{ scale: 1.2, rotate: 10 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="w-20 h-20 bg-gradient-to-br from-secondary to-black rounded-2xl flex items-center justify-center shadow-elegant group-hover:shadow-strong transition-shadow duration-300">
                      <product.icon className="w-8 h-8 text-white" />
                    </div>
                  </motion.div>

                  <h3 className="text-xl lg:text-2xl font-bold text-black mb-4 group-hover:text-secondary transition-colors duration-300 font-display">
                    {product.title}
                  </h3>

                  <p className="text-gray-600 leading-relaxed mb-6 flex-grow">
                    {product.description}
                  </p>

                  {/* Caractéristiques avec design amélioré */}
                  <div className="space-y-3">
                    {product.features.map((feature, featureIndex) => (
                      <motion.div
                        key={featureIndex}
                        className="flex items-center justify-center text-sm font-medium"
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 + featureIndex * 0.1 }}
                      >
                        <div className="w-full bg-gray-50 group-hover:bg-secondary/10 rounded-xl px-4 py-2 transition-colors duration-300">
                          <span className="text-secondary mr-2">✓</span>
                          <span className="text-gray-700 group-hover:text-secondary transition-colors duration-300">
                            {feature}
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>

        {/* Section de valeurs ajoutées */}
        <motion.div
          className="bg-gradient-to-r from-secondary to-black rounded-3xl p-8 lg:p-12 text-white text-center"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div className="max-w-4xl mx-auto">
            <h3 className="text-3xl lg:text-4xl font-bold mb-6 font-display">
              Pourquoi Choisir Notre Boucherie ?
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FaCertificate className="w-8 h-8 text-white" />
                </div>
                <h4 className="text-xl font-semibold mb-2">100% Halal</h4>
                <p className="text-white/80">
                  Certification halal garantie sur tous nos produits
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FaHeart className="w-8 h-8 text-white" />
                </div>
                <h4 className="text-xl font-semibold mb-2">Qualité Premium</h4>
                <p className="text-white/80">
                  Sélection rigoureuse de nos fournisseurs locaux
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FaCut className="w-8 h-8 text-white" />
                </div>
                <h4 className="text-xl font-semibold mb-2">Savoir-faire</h4>
                <p className="text-white/80">
                  Plus de 20 ans d'expérience artisanale
                </p>
              </div>
            </div>

            <motion.a
              href="#contact"
              className="inline-block bg-white text-secondary px-10 py-4 rounded-xl font-semibold text-lg hover:bg-gray-100 transition-colors duration-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Visitez notre boutique
            </motion.a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default ProductsSection;
