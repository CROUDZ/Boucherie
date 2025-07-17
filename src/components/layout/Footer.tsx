"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaTimes, FaHeart, FaCode, FaArrowUp } from "react-icons/fa";
import { useContent } from "@/hooks/useContent";
import EditableField from "../ui/EditableField";
import EditableImage from "../ui/EditableImage";
import { trpc } from "@/lib/trpc";
import { withTRPCWrapper } from "@/trpc/client";

const adminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";

interface LegalContent {
  companyName?: string;
  legalForm?: string;
  headquarters?: string;
  siret?: string;
  contactEmail?: string;
  publicationManager?: string;
  host?: string;
  rcs?: string;
  dataProtection?: string;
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
  legal?: LegalContent;
}

function setDeepValue<T extends Record<string, any>>(obj: T, path: string, value: any): T {
  if (!obj) {
    obj = {} as T;
  }
  const clone = { ...obj };
  const parts = path.split('.');
  let current: any = clone;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    if (current[part] === null || typeof current[part] !== 'object') {
      current[part] = {};
    } else {
      current[part] = current[part] ? { ...current[part] } : {};
    }
    current = current[part];
  }
  const lastKey = parts[parts.length - 1];
  current[lastKey] = value;
  return clone;
}


const Footer = () => {
  const [showLegalModal, setShowLegalModal] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const { content, loading, error, refetch } =
    useContent<FooterContent>("contact.json");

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
          fileName: `contact-${Date.now()}`,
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
          fileName: "contact.json",
          content: updatedContent,
        });

        if (!response.success) {
          console.error("❌ Erreur tRPC:");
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

  // Fonction pour remonter en haut de la page
  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  // Détection du scroll pour afficher le bouton "Remonter"
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 500);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <footer className="bg-gradient-to-r from-black via-secondary to-black text-white relative overflow-hidden">
        {/* Texture décorative */}
        <div className="absolute inset-0 texture-bg opacity-10"></div>

        <div className="relative">
          {/* Section principale du footer */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {/* Logo et description */}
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
                    <p className="text-white/80 font-medium">
                      <EditableField
                        value={(content as any)?.brandSubtitle || "Artisanale"}
                        onSave={(newValue) =>
                          handleSave("brandSubtitle", newValue)
                        }
                        className="text-white/80 font-medium"
                        placeholder="Sous-titre"
                      />
                    </p>
                  </div>
                </div>

                <p className="text-white/80 leading-relaxed mb-6 max-w-md">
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
                </p>
              </motion.div>

              {/* Liens rapides */}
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

              {/* Informations contact */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <h4 className="text-lg font-bold mb-6 font-display">Contact</h4>
                <div className="space-y-4">
                  <div>
                    <p className="text-white/60 text-sm mb-1">Adresse</p>
                    <p className="text-white/80">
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
                    </p>
                  </div>

                  <div>
                    <p className="text-white/60 text-sm mb-1">Téléphone</p>
                    <a
                      href={`tel:${content?.phone || "+33123456789"}`}
                      className="text-white/80 hover:text-white transition-colors duration-300"
                    >
                      <EditableField
                        value={content?.phone || "01 23 45 67 89"}
                        onSave={(newValue) => handleSave("phone", newValue)}
                        className="text-white/80 hover:text-white transition-colors duration-300"
                        placeholder="Numéro de téléphone"
                      />
                    </a>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Ligne de séparation */}
          <div className="border-t border-white/20"></div>

          {/* Section copyright */}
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

      {/* Bouton pour remonter en haut */}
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

      {/* Modal mentions légales améliorée */}
      <AnimatePresence>
        {showLegalModal && (
          <motion.div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowLegalModal(false)}
          >
            <motion.div
              className="bg-white rounded-2xl max-w-4xl w-full max-h-[85vh] overflow-hidden"
              initial={{ scale: 0.8, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 50 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* En-tête de la modal */}
              <div className="bg-gradient-to-r from-secondary to-black text-white p-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl lg:text-3xl font-bold font-display">
                    Mentions Légales
                  </h2>
                  <motion.button
                    onClick={() => setShowLegalModal(false)}
                    className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center hover:bg-white/30 transition-colors duration-200"
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <FaTimes className="w-5 h-5" />
                  </motion.button>
                </div>
              </div>

              {/* Contenu de la modal */}
              <div className="p-6 lg:p-8 max-h-[60vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <motion.div
                    className="space-y-6"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    {/* Raison sociale */}
                    <div className="bg-gray-50 rounded-xl p-6">
                      <h3 className="font-bold text-black mb-3 text-lg">
                        Raison sociale
                      </h3>
                      <EditableField
                        value={content?.legal?.companyName || "Boucherie Artisanale SARL"}
                        onSave={(newValue) => handleSave("legal.companyName", newValue)}
                        className="text-gray-700"
                        placeholder="Raison sociale"
                      />
                    </div>

                    {/* Forme juridique */}
                    <div className="bg-gray-50 rounded-xl p-6">
                      <h3 className="font-bold text-black mb-3 text-lg">
                        Forme juridique
                      </h3>
                      <EditableField
                        value={content?.legal?.legalForm || "SARL (Société à Responsabilité Limitée)"}
                        onSave={(newValue) => handleSave("legal.legalForm", newValue)}
                        className="text-gray-700"
                        placeholder="Forme juridique"
                      />
                    </div>

                    {/* Adresse du siège social */}
                    <div className="bg-gray-50 rounded-xl p-6">
                      <h3 className="font-bold text-black mb-3 text-lg">
                        Adresse du siège social
                      </h3>
                      <EditableField
                        value={content?.legal?.headquarters || "123 Rue de la Boucherie\n75001 Paris, France"}
                        onSave={(newValue) => handleSave("legal.headquarters", newValue)}
                        className="text-gray-700"
                        placeholder="Adresse complète"
                        multiline
                      />
                    </div>

                    {/* Numéro SIRET */}
                    <div className="bg-gray-50 rounded-xl p-6">
                      <h3 className="font-bold text-black mb-3 text-lg">
                        Numéro SIRET
                      </h3>
                      <EditableField
                        value={content?.legal?.siret || "123 456 789 00012"}
                        onSave={(newValue) => handleSave("legal.siret", newValue)}
                        className="text-gray-700 font-mono"
                        placeholder="Numéro SIRET"
                      />
                    </div>
                  </motion.div>

                  <motion.div
                    className="space-y-6"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    {/* Email de contact */}
                    <div className="bg-gray-50 rounded-xl p-6">
                      <h3 className="font-bold text-black mb-3 text-lg">
                        Email de contact
                      </h3>
                      <EditableField
                        value={content?.legal?.contactEmail || "contact@boucherie-artisanale.fr"}
                        onSave={(newValue) => handleSave("legal.contactEmail", newValue)}
                        className="text-gray-700"
                        placeholder="Email de contact"
                      />
                    </div>

                    {/* Responsable de la publication */}
                    <div className="bg-gray-50 rounded-xl p-6">
                      <h3 className="font-bold text-black mb-3 text-lg">
                        Responsable de la publication
                      </h3>
                      <EditableField
                        value={content?.legal?.publicationManager || "M. Jean Dupont, Gérant"}
                        onSave={(newValue) => handleSave("legal.publicationManager", newValue)}
                        className="text-gray-700"
                        placeholder="Responsable de publication"
                      />
                    </div>

                    {/* Hébergeur */}
                    <div className="bg-gray-50 rounded-xl p-6">
                      <h3 className="font-bold text-black mb-3 text-lg">
                        Hébergeur
                      </h3>
                      <EditableField
                        value={content?.legal?.host || "Vercel Inc.\n340 S Lemon Ave #4133\nWalnut, CA 91789, USA"}
                        onSave={(newValue) => handleSave("legal.host", newValue)}
                        className="text-gray-700"
                        placeholder="Hébergeur"
                        multiline
                      />
                    </div>

                    {/* Numéro RCS */}
                    <div className="bg-gray-50 rounded-xl p-6">
                      <h3 className="font-bold text-black mb-3 text-lg">
                        Numéro RCS
                      </h3>
                      <EditableField
                        value={content?.legal?.rcs || "Paris B 123 456 789"}
                        onSave={(newValue) => handleSave("legal.rcs", newValue)}
                        className="text-gray-700 font-mono"
                        placeholder="Numéro RCS"
                      />
                    </div>
                  </motion.div>
                </div>

                {/* Section protection des données */}
                <motion.div
                  className="mt-8 bg-gradient-to-r from-secondary/10 to-black/10 rounded-xl p-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <h3 className="font-bold text-black mb-3 text-lg">
                    Protection des données
                  </h3>
                  <EditableField
                    value={content?.legal?.dataProtection || "Conformément au Règlement Général sur la Protection des Données (RGPD), vous disposez d'un droit d'accès, de rectification et de suppression des données vous concernant. Pour exercer ces droits, contactez-nous à l'adresse email ci-dessus."}
                    onSave={(newValue) => handleSave("legal.dataProtection", newValue)}
                    className="text-gray-700 leading-relaxed"
                    placeholder="Texte de protection des données"
                    multiline
                  />
                </motion.div>
              </div>

              {/* Pied de la modal */}
              <div className="bg-gray-50 p-6 text-center">
                <motion.button
                  onClick={() => setShowLegalModal(false)}
                  className="bg-gradient-to-r from-secondary to-black text-white px-8 py-3 rounded-xl font-semibold"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Fermer
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default withTRPCWrapper(Footer);