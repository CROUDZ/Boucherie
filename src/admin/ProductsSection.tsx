"use client";

import { motion } from "framer-motion";
import {
  FaHeart,
  FaDrumstickBite,
  FaCut,
  FaUtensils,
  FaCertificate,
} from "react-icons/fa";
import { useAdminContent } from "@/hooks/useAdminContent";
import EditableField from "@/components/EditableField";
import AdminControls from "@/components/AdminControls";
import { useCallback } from "react";

interface Product {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  features: string[];
  color: string;
}

const ProductsSection = () => {
  const { content, loading, error, updateField, saveContent, saving } =
    useAdminContent("products");

  // Fonction de sauvegarde pour les champs
  const handleSaveField = useCallback(async (field: string, value: unknown) => {
    const newContent = updateField(field, value);
    return await saveContent(newContent);
  }, [updateField, saveContent]);

  // Fonction pour sauvegarder un item spécifique
  const handleSaveItem = useCallback(async (index: number, field: string, value: string) => {
    const currentItems = Array.isArray(content.items) ? content.items : [];
    const newItems = [...currentItems];
    const currentItem = newItems[index] as Record<string, string> || {};
    newItems[index] = { ...currentItem, [field]: value };
    const newContent = updateField('items', newItems);
    return await saveContent(newContent);
  }, [content.items, updateField, saveContent]);

  // Fonction pour ajouter un nouveau produit
  const handleAddProduct = useCallback(async () => {
    const currentItems = Array.isArray(content.items) ? content.items : [];
    const newItems = [...currentItems];
    newItems.push({
      name: "Nouveau produit",
      description: "Description du nouveau produit",
      price: "À définir"
    });
    const newContent = updateField('items', newItems);
    await saveContent(newContent);
  }, [content.items, updateField, saveContent]);

  // Fonction pour supprimer un produit
  const handleRemoveProduct = useCallback(async (index: number) => {
    const currentItems = Array.isArray(content.items) ? content.items : [];
    const newItems = [...currentItems];
    newItems.splice(index, 1);
    const newContent = updateField('items', newItems);
    await saveContent(newContent);
  }, [content.items, updateField, saveContent]);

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

  const itemsArray = Array.isArray(content.items) ? content.items : [];
  const contentTitle = typeof content.title === 'string' ? content.title : '';
  const contentDescription = typeof content.description === 'string' ? content.description : '';

  const products: Product[] = itemsArray.map((item: { name: string; description: string; price: string }, index: number) => ({
    title: item.name,
    description: item.description,
    icon: defaultIcons[index % defaultIcons.length],
    features: [item.price, "Qualité premium", "Fraîcheur garantie"],
    color: defaultColors[index % defaultColors.length],
  }));

  return (
    <section id="produits" className="section-padding bg-white relative">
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

          <div className="mb-8">
            <EditableField
              value={contentTitle}
              onSave={(value) => handleSaveField('title', value)}
              label="Titre de la section"
              className="section-title text-center"
              saving={saving}
            />
          </div>

          <div className="w-24 h-1 bg-gradient-to-r from-secondary to-black mx-auto mb-8"></div>

          <div className="max-w-2xl mx-auto">
            <EditableField
              value={contentDescription}
              onSave={(value) => handleSaveField('description', value)}
              label="Description de la section"
              className="section-subtitle text-center"
              multiline
              saving={saving}
            />
          </div>
        </motion.div>

        {/* Contrôles d'administration */}
        <AdminControls
          onAddItem={handleAddProduct}
          onRemoveItem={handleRemoveProduct}
          itemCount={products.length}
          label="Produit"
          saving={saving}
        />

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
                  {/* Icône avec animation */}
                  <motion.div
                    className="mb-6 text-secondary mx-auto"
                    whileHover={{ scale: 1.2, rotate: 10 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="w-20 h-20 bg-gradient-to-br from-secondary to-black rounded-2xl flex items-center justify-center shadow-elegant group-hover:shadow-strong transition-shadow duration-300">
                      <product.icon className="w-8 h-8 text-white" />
                    </div>
                  </motion.div>

                  <div className="mb-4">
                    <EditableField
                      value={itemsArray[index]?.name || ''}
                      onSave={(value) => handleSaveItem(index, 'name', value)}
                      label={`Nom du produit ${index + 1}`}
                      className="text-xl lg:text-2xl font-bold text-black group-hover:text-secondary transition-colors duration-300 font-display"
                      saving={saving}
                    />
                  </div>

                  <div className="mb-6 flex-grow">
                    <EditableField
                      value={itemsArray[index]?.description || ''}
                      onSave={(value) => handleSaveItem(index, 'description', value)}
                      label={`Description du produit ${index + 1}`}
                      className="text-gray-600 leading-relaxed"
                      multiline
                      saving={saving}
                    />
                  </div>

                  <div className="mb-6">
                    <EditableField
                      value={itemsArray[index]?.price || ''}
                      onSave={(value) => handleSaveItem(index, 'price', value)}
                      label={`Prix du produit ${index + 1}`}
                      className="text-lg font-semibold text-secondary"
                      saving={saving}
                    />
                  </div>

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
