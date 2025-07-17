"use client";

import { motion } from "framer-motion";
import { FaCamera, FaTrash, FaPlus, FaPiedPiper } from "react-icons/fa";
import { useState, useCallback } from "react";
import { useContent } from "@/hooks/useContent";
import { usePreviewContext } from "@/context/PreviewContext";
import EditableField from "../ui/EditableField";
import EditableImage from "../ui/EditableImage";
import { trpc } from "@/lib/trpc";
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

interface GalleryImage {
  id: number;
  alt: string;
  category: string;
  description: string;
  image: string;
  color: string;
}

interface GalleryContent {
  title: string;
  description: string;
  items: GalleryImage[];
  callToActionDescription: string;
}

const GallerySection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isBlack, setIsBlack] = useState<boolean>(false);
  const { previewMode } = usePreviewContext();

  const { content, loading, error, refetch } =
    useContent<GalleryContent>("gallery.json");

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
          fileName: `gallery-${Date.now()}`,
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
          fileName: "gallery.json",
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

  const handleSave = useCallback(
    async (field: string, newValue: string) => {
      try {
        const updatedContent = { ...content, [field]: newValue };

        console.log("Saving content:", updatedContent);

        const response = await saveContentMutation.mutateAsync({
          fileName: "home.json",
          content: updatedContent,
        });

        console.log("Content saved successfully:", response);

        if (!response.success) {
          return false;
        }

        await refetch();
        return true;
      } catch (error) {
        console.error("❌ Erreur lors de la sauvegarde:", error);
        return false;
      }
    },
    [refetch, saveContentMutation, content],
  );

  const handleDeleteImage = useCallback(
    async (imageId: number) => {
      if (!content) return false;

      const newItems = content.items.filter((item) => item.id !== imageId);

      try {
        const response = await saveContentMutation.mutateAsync({
          fileName: "gallery.json",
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

  // Fonction pour ajouter une image
  const handleAddImage = useCallback(async () => {
    if (!content || selectedCategory === "all") return;

    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        try {
          const imageUrl = await uploadImage(file);

          const newItem: GalleryImage = {
            id: Date.now(), // ID temporaire
            alt: "Nouvelle image",
            category: selectedCategory,
            description: "",
            image: imageUrl,
            color: "#FFFFFF",
          };

          const newItems = [...content.items, newItem];
          const response = await saveContentMutation.mutateAsync({
            fileName: "gallery.json",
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
  }, [content, selectedCategory, uploadImage, saveContentMutation, refetch]);

  // Images avec descriptions et gradients améliorés
  const galleryImages = content?.items || [];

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

  if (loading || !content) return <Loading />;
  if (error) return <GlobalError error={error} reset={refetch} />;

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
              value={content.title || "Notre Galerie"}
              onSave={(newValue) => handleSave("title", newValue)}
              className="section-title"
              placeholder="Titre de la galerie"
            />
          </h2>

          <div className="w-24 h-1 bg-gradient-to-r from-secondary to-black mx-auto mb-8"></div>

          <EditableField
            value={
              content.description ||
              "Plongez dans l'univers de notre boucherie artisanale et découvrez notre savoir-faire traditionnel à travers ces moments capturés"
            }
            onSave={(newValue) => handleSave("description", newValue)}
            className="section-subtitle"
            placeholder="Description de la galerie"
            multiline
          />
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
            return (
              <motion.div
                key={image.id}
                className="group relative aspect-square bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-elegant cursor-pointer"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                layout
                role="button"
                aria-label={`Voir l'image: ${image.alt}`}
                tabIndex={0}
              >
                {isEditEnabled && selectedCategory !== "all" && (
                  <>
                    <button
                      onClick={() => handleDeleteImage(image.id)}
                      className="absolute top-2 right-2 z-30 bg-red-500 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                      aria-label="Supprimer l'image"
                    >
                      <FaTrash />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsBlack(!isBlack);
                        handleItemsSave(
                          index,
                          "color",
                          isBlack ? "#FFFFFF" : "#000000",
                        );
                      }}
                      className={`
                        absolute top-2 left-2 flex z-30 items-center w-8 h-8 rounded-full p-1 transition-colors
                        ${content.items[index].color === "#000000" ? "bg-black" : "bg-white"}
                        focus:outline-none focus:ring-2 border-2 border-blue-500
                      `}
                      aria-label="Basculer entre noir et blanc"
                    ></button>
                  </>
                )}

                {/* Image de fond */}
                <div className="absolute inset-0">
                  <EditableImage
                    src={content.items[index].image || "/default-image.webp"}
                    alt="Background Hero"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onImageChange={(newImageUrl) =>
                      handleItemsSave(index, "image", newImageUrl)
                    }
                    uploadMutation={uploadImage}
                    placeholder="Changer l'image d'arrière-plan"
                    targetWidth={1920}
                    targetHeight={1080}
                    editable={true}
                    defaultImage="/default-image.webp"
                  />
                </div>

                {/* Overlay animé */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/30 opacity-0 pointer-events-none"
                  initial={{ opacity: 0, y: "100%" }}
                  whileHover={{
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.4, ease: "easeOut" },
                  }}
                />

                {/* Contenu principal - animé */}
                <motion.div
                  className="relative z-10 h-full flex flex-col items-center justify-end p-6"
                  initial={{ y: 100, opacity: 0 }}
                  whileHover={{
                    y: 0,
                    opacity: 1,
                    transition: {
                      duration: 0.5,
                      delay: 0.1,
                      ease: "backOut",
                    },
                  }}
                >
                  <div className="w-full">
                    <h3>
                      <EditableField
                        value={content.items[index].alt || ""}
                        onSave={(newValue) =>
                          handleItemsSave(index, "alt", newValue)
                        }
                        className={`text-xl font-bold mb-2 text-${content?.items[index].color || "white"} text-center drop-shadow-lg`}
                        placeholder="Sous-titre de l'image"
                        multiline
                      />
                    </h3>

                    <EditableField
                      value={content.items[index].description || ""}
                      onSave={(newValue) =>
                        handleItemsSave(index, "description", newValue)
                      }
                      className={`text-md text-${content?.items[index].color || "white"} text-center drop-shadow-lg transition-opacity`}
                      placeholder="Description de l'image"
                      multiline
                    />
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
          {isEditEnabled && selectedCategory !== "all" && (
            <motion.div
              className="group relative aspect-square bg-gray-200 border-2 border-dashed border-gray-400 rounded-2xl overflow-hidden 
            flex items-center justify-center cursor-pointer hover:bg-gray-300 transition-colors"
              whileHover={{ scale: 1.02 }}
              onClick={handleAddImage}
            >
              <div className="text-center p-4">
                <FaPlus className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                <span className="font-medium text-gray-700">
                  Ajouter une image
                </span>
                <p className="text-sm text-gray-500 mt-1">
                  Catégorie:{" "}
                  {categories.find((c) => c.id === selectedCategory)?.label}
                </p>
              </div>
            </motion.div>
          )}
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

            <EditableField
              value={
                content.callToActionDescription ||
                "Ces images ne représentent qu'un aperçu de notre passion. Venez découvrir nos produits directement en boutique et laissez-vous séduire par la qualité de notre savoir-faire artisanal !"
              }
              onSave={(newValue) =>
                handleSave("callToActionDescription", newValue)
              }
              className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed"
              placeholder="Description du call-to-action"
              multiline
            />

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

export default withTRPCWrapper(GallerySection);
