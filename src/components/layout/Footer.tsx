"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaHeart, FaCode, FaArrowUp } from "react-icons/fa";
import { useContent } from "@/hooks/useContent";
import EditableField from "../ui/EditableField";
import EditableImage from "../ui/EditableImage";
import { usePreviewContext } from "@/context/PreviewContext";
import { trpc } from "@/lib/trpc";
import { withTRPCWrapper } from "@/trpc/client";
import dynamic from "next/dynamic";

const Modal = dynamic(() => import("./Modal"), {
  ssr: false,
  loading: () => <Loading />,
});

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

// Correction : Définir LegalField ici pour être cohérent avec Modal
interface LegalField {
  id: string;
  label: string;
  value: string;
  multiline?: boolean;
}

interface FooterContent {
  image?: string;
  description?: string;
  address?: string;
  phone?: string;
  hours?: string;
  brandName?: string;
  brandSubtitle?: string;
  footerDescription?: string;
  copyright?: string;
  legal?: {
    fields?: LegalField[];
  };
}

function setDeepValue<T extends Record<string, any>>(
  obj: T,
  path: string,
  value: any,
): T {
  const clone = { ...obj };
  const parts = path.split(".");
  let current: any = clone;

  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    current[part] = current[part] ? { ...current[part] } : {};
    current = current[part];
  }

  const lastKey = parts[parts.length - 1];
  current[lastKey] = value;
  return clone;
}

const Footer = () => {
  const [showLegalModal, setShowLegalModal] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const { previewMode } = usePreviewContext();
  const isEditEnabled = adminMode && previewMode === "edit";

  const { content, loading, error, refetch } =
    useContent<FooterContent>("footer.json");

  const saveContentMutation = trpc.admin.saveContent.useMutation();
  const uploadImageMutation = trpc.admin.uploadImage.useMutation();

  // Correction : Utiliser LegalField[] au lieu de LegalContent[]
  const handleSaveFields = async (fields: LegalField[]) => {
    return handleSave("legal.fields", JSON.stringify(fields));
  };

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
          fileName: `footer-${Date.now()}`,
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
        const updatedContent = setDeepValue({ ...content }, field, newValue);

        const response = await saveContentMutation.mutateAsync({
          fileName: "footer.json",
          content: updatedContent,
        });

        if (!response.success) return false;

        await refetch();
        return true;
      } catch (error) {
        console.error("❌ Erreur lors de la sauvegarde:", error);
        return false;
      }
    },
    [refetch, saveContentMutation, content],
  );

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 500);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (error) {
    return <GlobalError error={error} reset={refetch} />;
  }
  if (loading || !content) {
    return <Loading />;
  }

  return (
    <>
      <footer className="bg-gradient-to-r from-black via-secondary to-black text-white relative overflow-hidden">
        <div className="absolute inset-0 texture-bg opacity-10"></div>

        <div className="relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <motion.div
                className="lg:col-span-2"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="flex items-center space-x-4 mb-6">
                  <div className="relative">
                    <div className="w-16 h-16 bg-gradient-to-br from-white/20 to-white/10 rounded-2xl flex items-center justify-center">
                      <EditableImage
                        src={content?.image || "/default-image.webp"}
                        alt="Boucherie artisanale"
                        className="w-full h-full object-cover"
                        placeholder="Changer l'image hero"
                        targetWidth={400}
                        targetHeight={300}
                        onImageChange={(newImageUrl) =>
                          handleSave("image", newImageUrl)
                        }
                        uploadMutation={uploadImage}
                      />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full"></div>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold font-display">
                      <EditableField
                        value={(content as any)?.brandName || "Boucherie"}
                        onSave={(newValue) => handleSave("brandName", newValue)}
                        className="text-2xl font-bold font-display"
                        placeholder="Nom de la marque"
                      />
                    </h3>
                    <EditableField
                      value={(content as any)?.brandSubtitle || "Artisanale"}
                      onSave={(newValue) =>
                        handleSave("brandSubtitle", newValue)
                      }
                      className="text-white/80 font-medium"
                      placeholder="Sous-titre"
                    />
                  </div>
                </div>

                <EditableField
                  value={
                    (content as any)?.footerDescription ||
                    "Votre boucherie de confiance depuis plus de 20 ans. Nous mettons notre savoir-faire artisanal au service de la qualité et du respect des traditions halal."
                  }
                  onSave={(newValue) =>
                    handleSave("footerDescription", newValue)
                  }
                  className="text-white/80 leading-relaxed mb-6 max-w-md"
                  placeholder="Description du footer"
                  multiline
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <h4 className="text-lg font-bold mb-6 font-display">
                  Navigation
                </h4>
                <ul className="space-y-3">
                  {[
                    { label: "Accueil", href: "#accueil" },
                    { label: "Nos Produits", href: "#produits" },
                    { label: "Nos Engagements", href: "#engagements" },
                    { label: "Galerie", href: "#galerie" },
                    { label: "Contact", href: "#contact" },
                  ].map((link, index) => (
                    <motion.li
                      key={link.label}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <a
                        href={link.href}
                        className="text-white/80 hover:text-white transition-colors duration-300 flex items-center group"
                      >
                        <span className="w-2 h-2 bg-white/40 rounded-full mr-3 group-hover:bg-white transition-colors duration-300"></span>
                        {link.label}
                      </a>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <h4 className="text-lg font-bold mb-6 font-display">Contact</h4>
                <div className="space-y-4">
                  <div>
                    <p className="text-white/60 text-sm mb-1">Adresse</p>
                    <EditableField
                      value={
                        content?.address ||
                        "123 Rue de la Boucherie\n75001 Paris"
                      }
                      onSave={(newValue) => handleSave("address", newValue)}
                      className="text-white/80"
                      placeholder="Adresse complète"
                      multiline
                    />
                  </div>

                  <div>
                    <p className="text-white/60 text-sm mb-1">Téléphone</p>
                    {isEditEnabled ? (
                      <EditableField
                        value={content?.phone || "01 23 45 67 89"}
                        onSave={(newValue) => handleSave("phone", newValue)}
                        className="text-white/80 hover:text-white transition-colors duration-300"
                        placeholder="Numéro de téléphone"
                      />
                    ) : (
                      <a
                        href={`tel:${content?.phone || "+33123456789"}`}
                        className="text-white/80 hover:text-white transition-colors duration-300"
                      >
                        {content?.phone || "+33 1 23 45 67 89"}
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          <div className="border-t border-white/20"></div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <motion.div
                className="flex items-center space-x-2 text-white/60"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
              >
                <span>
                  <EditableField
                    value={
                      (content as any)?.copyright ||
                      "© 2025 Boucherie Artisanale."
                    }
                    onSave={(newValue) => handleSave("copyright", newValue)}
                    className="text-white/60"
                    placeholder="Texte de copyright"
                  />
                </span>
                <FaHeart className="w-3 h-3 text-red-400" />
                <span>Tous droits réservés.</span>
              </motion.div>

              <motion.div
                className="flex items-center space-x-6 text-sm"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <motion.button
                  onClick={() => setShowLegalModal(true)}
                  className="text-white/60 hover:text-white transition-colors duration-300 underline underline-offset-2"
                  whileHover={{ scale: 1.05 }}
                >
                  Mentions légales
                </motion.button>

                <div className="flex items-center space-x-2 text-white/40">
                  <span>Créé avec</span>
                  <FaCode className="w-3 h-3" />
                  <span>par nos soins</span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 w-12 h-12 bg-gradient-to-br from-secondary to-black text-white rounded-full flex items-center justify-center shadow-elegant z-40"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Remonter en haut de la page"
          >
            <FaArrowUp className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>

      {showLegalModal && content && (
        <Modal
          content={content}
          handleSaveFields={handleSaveFields}
          showLegalModal={showLegalModal}
          setShowLegalModal={setShowLegalModal}
          adminMode={adminMode && previewMode === "edit"}
        />
      )}
    </>
  );
};

export default withTRPCWrapper(Footer);
