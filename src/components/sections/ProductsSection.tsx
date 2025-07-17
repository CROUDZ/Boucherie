"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { FaHeart, FaCut, FaCertificate, FaPlus, FaTrash } from "react-icons/fa";
import { useContent } from "@/hooks/useContent";
import EditableImage from "../ui/EditableImage";
import EditableField from "../ui/EditableField";
import { trpc } from "@/lib/trpc";
import { usePreviewContext } from "@/context/PreviewContext";
import { withTRPCWrapper } from "@/trpc/client";
import dynamic from "next/dynamic";

const Loading = dynamic(() => import("@/app/loading"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      Chargement...
    </div>
  ),
});

const GlobalError = dynamic(() => import("@/app/global-error"), {
  ssr: false,
  loading: () => <Loading />,
});

const adminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";

interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  image: string;
}

interface ProductsContent {
  title: string;
  description: string;
  items: Product[];
  valueTitle: string;
  valueTitle1: string;
  valueDescription1: string;
  valueTitle2: string;
  valueDescription2: string;
  valueTitle3: string;
  valueDescription3: string;
}

const ProductsSection = () => {
  const [showSuccessMessage, setShowSuccessMessage] = useState<string | null>(
    null,
  );
  const { previewMode } = usePreviewContext();

  const { content, loading, error, refetch } =
    useContent<ProductsContent>("products.json");

  const isEditEnabled = adminMode && previewMode === "edit";

  const saveContentMutation = trpc.admin.saveContent.useMutation();
  const uploadImageMutation = trpc.admin.uploadImage.useMutation();

  const uploadImage = useCallback(
    async (file: File) => {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const base64 = Buffer.from(arrayBuffer).toString("base64");

        const fileData = {
          name: file.name,
          type: file.type,
          size: file.size,
          data: base64,
        };

        const result = await uploadImageMutation.mutateAsync({
          file: fileData,
          fileName: `products-${Date.now()}`,
        });

        if (!result.success) {
          throw new Error(result.message || "Échec de l'upload");
        }
        return result.path;
      } catch (error) {
        console.error("Erreur upload:", error);
        throw new Error("Échec du téléchargement de l'image");
      }
    },
    [uploadImageMutation],
  );

  const handleSave = useCallback(
    async (field: string, newValue: string) => {
      try {
        const updatedContent = { ...content, [field]: newValue };

        const response = await saveContentMutation.mutateAsync({
          fileName: "products.json",
          content: updatedContent,
        });

        if (!response.success) {
          console.error("❌ Erreur tRPC:");
          return false;
        }

        await refetch();
        setShowSuccessMessage("Produit ajouté avec succès!");
        setTimeout(() => setShowSuccessMessage(null), 3000);

        return true;
      } catch (error) {
        console.error("❌ Erreur lors de la sauvegarde:", error);
        return false;
      }
    },
    [refetch, saveContentMutation, content],
  );

  const handleItemsSave = useCallback(
    async (index: number, key: string, newValue: string) => {
      if (!content) return false;

      // Cloner le tableau d'items
      const updatedItems = [...content.items];
      // Mettre à jour l'image de l'item à l'index donné
      updatedItems[index] = {
        ...updatedItems[index],
        [key]: newValue,
      };

      try {
        // Sauvegarder le contenu avec le nouveau tableau d'items
        const response = await saveContentMutation.mutateAsync({
          fileName: "products.json",
          content: { ...content, items: updatedItems },
        });

        if (!response.success) {
          console.error("❌ Erreur tRPC lors de la sauvegarde de l'image:");
          return false;
        }

        await refetch();
        return true;
      } catch (error) {
        console.error("❌ Erreur lors de la sauvegarde de l'image:", error);
        return false;
      }
    },
    [refetch, saveContentMutation, content],
  );

  const handleDeleteProduct = useCallback(
    async (productId: number) => {
      if (!content) return false;

      const newItems = content.items.filter((item) => item.id !== productId);

      try {
        const response = await saveContentMutation.mutateAsync({
          fileName: "products.json",
          content: { ...content, items: newItems },
        });

        if (!response.success) return false;

        await refetch();
        return true;
      } catch (error) {
        console.error("Erreur suppression:", error);
        return false;
      }
    },
    [refetch, saveContentMutation, content],
  );

  // Fonction pour ajouter un produit
  const handleAddProduct = useCallback(async () => {
    if (!content) return;

    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        try {
          const imageUrl = await uploadImage(file);

          const newItem: Product = {
            id: Math.floor(Math.random() * 1000000),
            name: "Nouveau produit",
            description: "",
            image: imageUrl,
            price: "0€",
          };

          const newItems = [...content.items, newItem];
          const response = await saveContentMutation.mutateAsync({
            fileName: "products.json",
            content: { ...content, items: newItems },
          });

          if (!response.success) {
            throw new Error("Échec de l'ajout de l'image");
          }

          await refetch();
        } catch (error) {
          console.error("Erreur ajout image:", error);
        }
      }
    };

    input.click();
  }, [content, uploadImage, saveContentMutation, refetch]);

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
    id: item.id || index + 1,
    name: item.name,
    description: item.description,
    price: item.price,
    image: item.image,
  }));


  // Vérifier que content.items est un tableau
  if (!Array.isArray(content.items) && !content && loading) {
    return (
      <Loading />
    );
  }

  if (error) {
    return (
      <GlobalError error={error} reset={refetch} />
    );
  }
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

          <h2 className="section-title">
            <EditableField
              value={content.title || "Notre Galerie"}
              onSave={(newValue) => handleSave("title", newValue)}
              className="section-title"
              placeholder="Titre de la galerie"
            />
          </h2>

          <div className="w-24 h-1 bg-gradient-to-r from-secondary to-black mx-auto mb-8"></div>

          <EditableField
            value={content.description || "Notre Galerie"}
            onSave={(newValue) => handleSave("description", newValue)}
            className="section-subtitle"
            placeholder="Titre de la galerie"
          />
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
                className="card p-8 h-full relative overflow-hidden bg-whiterounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300"
                whileHover={{ y: -8 }}
                transition={{ duration: 0.3 }}
              >
                {isEditEnabled && (
                  <button
                    onClick={() => handleDeleteProduct(product.id)}
                    className="absolute top-2 right-2 z-30 bg-red-500 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                    aria-label="Supprimer le produit"
                  >
                    <FaTrash />
                  </button>
                )}
                {/* Gradient de fond animé */}
                <motion.div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="relative z-10 text-center h-full flex flex-col">
                  {/* Image du produit ou icône */}
                  <div className="mb-6 mx-auto">
                    <div className="w-32 h-32 rounded-2xl overflow-hidden shadow-elegant group-hover:shadow-strong transition-shadow duration-300">
                      <EditableImage
                        src={
                          content.items[index]?.image || "/default-image.webp"
                        }
                        alt={content.items[index]?.name || "Produit"}
                        className="w-full h-full object-cover"
                        placeholder={`Modifier l'image de ${content.items[index]?.name}`}
                        targetWidth={320}
                        targetHeight={320}
                        uploadMutation={uploadImage}
                        onImageChange={(newImageUrl) =>
                          handleItemsSave(index, "image", newImageUrl)
                        }
                      />
                    </div>
                  </div>

                  <h3 className="text-xl lg:text-2xl font-bold text-black mb-4 group-hover:text-secondary transition-colors duration-300 font-display">
                    <EditableField
                      value={content.items[index]?.name || "Produit"}
                      onSave={(newValue) =>
                        handleItemsSave(index, "name", newValue)
                      }
                      className="section-subtitle"
                      placeholder="Titre de la galerie"
                    />
                  </h3>

                  <EditableField
                    value={
                      content.items[index]?.description ||
                      "Description du produit"
                    }
                    onSave={(newValue) =>
                      handleItemsSave(index, "description", newValue)
                    }
                    className="text-gray-600 leading-relaxed mb-6 flex-grow"
                    placeholder="Description du produit"
                    multiline
                  />

                  {/* Caractéristiques avec design amélioré */}
                  <div className="space-y-3">
                    <EditableField
                      value={content.items[index]?.price || "Prix du produit"}
                      onSave={(newValue) =>
                        handleItemsSave(index, "price", newValue)
                      }
                      className="text-gray-600"
                      placeholder="Prix du produit"
                      multiline
                    />
                  </div>
                </div>
              </motion.div>
            </motion.div>
          ))}
          {isEditEnabled && (
            <motion.div
              className="group relative aspect-square bg-gray-200 border-2 border-dashed border-gray-400 rounded-2xl overflow-hidden 
                      flex items-center justify-center cursor-pointer hover:bg-gray-300 transition-colors"
              whileHover={{ scale: 1.02 }}
              onClick={handleAddProduct}
            >
              <div className="text-center p-4">
                <FaPlus className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                <span className="font-medium text-gray-700">
                  Ajouter un produit
                </span>
              </div>
            </motion.div>
          )}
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
              <EditableField
                value={
                  content.valueTitle || "Pourquoi Choisir Notre Boucherie ?"
                }
                onSave={(newValue) => handleSave("valueTitle", newValue)}
                className="section-title"
                placeholder="Titre de la section"
              />
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FaCertificate className="w-8 h-8 text-white" />
                </div>
                <h4 className="text-xl font-semibold mb-2">
                  <EditableField
                    value={content.valueTitle1 || "100% Halal"}
                    onSave={(newValue) => handleSave("valueTitle1", newValue)}
                    className=""
                    placeholder="Titre de la valeur"
                  />
                </h4>

                <EditableField
                  value={
                    content.valueDescription1 ||
                    "Certification halal garantie sur tous nos produits"
                  }
                  onSave={(newValue) =>
                    handleSave("valueDescription1", newValue)
                  }
                  className="text-white/80"
                  placeholder="Description de la valeur"
                />
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FaHeart className="w-8 h-8 text-white" />
                </div>
                <h4 className="text-xl font-semibold mb-2">
                  <EditableField
                    value={content.valueTitle2 || "Qualité Premium"}
                    onSave={(newValue) => handleSave("valueTitle2", newValue)}
                    className=""
                    placeholder="Titre de la valeur"
                  />
                </h4>

                <EditableField
                  value={
                    content.valueDescription2 ||
                    "Sélection rigoureuse de nos fournisseurs locaux"
                  }
                  onSave={(newValue) =>
                    handleSave("valueDescription2", newValue)
                  }
                  className="text-white/80"
                  placeholder="Description de la valeur"
                />
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FaCut className="w-8 h-8 text-white" />
                </div>
                <h4 className="text-xl font-semibold mb-2">
                  <EditableField
                    value={content.valueTitle3 || "Savoir-faire"}
                    onSave={(newValue) => handleSave("valueTitle3", newValue)}
                    className=""
                    placeholder="Titre de la valeur"
                  />
                </h4>
                <EditableField
                  value={
                    content.valueDescription3 ||
                    "Plus de 20 ans d'expérience artisanale"
                  }
                  onSave={(newValue) =>
                    handleSave("valueDescription3", newValue)
                  }
                  className="text-white/80"
                  placeholder="Description de la valeur"
                />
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

export default withTRPCWrapper(ProductsSection);
