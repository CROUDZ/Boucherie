"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  FaPhone,
  FaMapMarkerAlt,
  FaClock,
  FaInstagram,
  FaFacebookF,
  FaWhatsapp,
  FaEnvelope,
  FaCommentDots,
} from "react-icons/fa";
import { useContent } from "@/hooks/useContent";
import EditableField from "../ui/EditableField";
import { trpc } from "@/lib/trpc";
import { usePreviewContext } from "@/context/PreviewContext";
import { withTRPCWrapper } from "@/trpc/client";

const adminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";

interface ContactContent {
  title: string;
  description: string;
  email: string;
  address: string;
  phone: string;
  hours: {
    monday: string;
    tuesday: string;
    wednesday: string;
    thursday: string;
    friday: string;
    saturday: string;
    sunday: string;
  };
  socialLinks: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
  };
}

const ContactSection = () => {
  const { content, loading, error, refetch } =
    useContent<ContactContent>("contact.json");

  const { previewMode } = usePreviewContext();

  const isEditEnabled = adminMode && previewMode === "edit";

  const saveContentMutation = trpc.admin.saveContent.useMutation();

  const handleHoursSave = useCallback(
    async (dayKey: string, newValue: string) => {
      if (!content || !content.hours) return false;

      const updatedHours = {
        ...content.hours,
        [dayKey]: newValue,
      };

      const updatedContent = {
        ...content,
        hours: updatedHours,
      };

      try {
        const response = await saveContentMutation.mutateAsync({
          fileName: "contact.json",
          content: updatedContent,
        });

        if (!response.success) {
          console.error("❌ Erreur tRPC lors de la sauvegarde des horaires:");
          return false;
        }

        await refetch();
        return true;
      } catch (error) {
        console.error("❌ Erreur lors de la sauvegarde des horaires:", error);
        return false;
      }
    },
    [refetch, saveContentMutation, content],
  );

  const handleSave = useCallback(
    async (field: string, newValue: string | { [key: string]: string }) => {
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

  if (loading) {
    return (
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </section>
    );
  }

  if (error || !content) {
    return (
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 text-center text-red-600">
          <p>Erreur lors du chargement du contenu</p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="contact"
      className="section-padding bg-gradient-to-br from-gray-50 via-white to-gray-100 relative overflow-hidden"
    >
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
            <FaCommentDots className="mr-2" />
            Restons en contact
          </motion.div>

          <h2 className="section-title">
            <EditableField
              value={content.title || "Boucherie"}
              onSave={(newValue) => handleSave("title", newValue)}
              className="section-title"
              placeholder="Titre de la section de contact"
            />
          </h2>

          <div className="w-24 h-1 bg-gradient-to-r from-secondary to-black mx-auto mb-8"></div>

          <EditableField
            value={
              content.description ||
              "Retrouvez-nous en boutique ou contactez-nous pour toute information, commande spéciale ou conseil personnalisé"
            }
            onSave={(newValue) => handleSave("description", newValue)}
            className="text-lg text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed"
            placeholder="Description de la section de contact"
            multiline
          />
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Colonne des informations de contact */}
          <motion.div
            className="space-y-8"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            {/* Adresse */}
            <motion.div
              className="card p-6 group"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="flex items-start space-x-4">
                <div className="w-14 h-14 bg-gradient-to-br from-secondary to-black rounded-2xl flex items-center justify-center flex-shrink-0 shadow-elegant">
                  <FaMapMarkerAlt className="text-white w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-black mb-3 font-display group-hover:text-secondary transition-colors duration-300">
                    Notre Adresse
                  </h3>
                  <div className="text-gray-600 leading-relaxed mb-4">
                    <EditableField
                      value={content.address}
                      onSave={(newValue) => handleSave("address", newValue)}
                      placeholder="Entrez l'adresse de la boutique"
                      className="text-gray-600 leading-relaxed"
                      multiline
                    />
                  </div>
                  <motion.a
                    href={`https://maps.google.com/?q=${encodeURIComponent(content.address?.replace(/\n/g, " ") || "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-secondary hover:text-black font-semibold"
                    whileHover={{ scale: 1.05 }}
                  >
                    <FaMapMarkerAlt className="mr-2" />
                    Voir sur Google Maps
                  </motion.a>
                </div>
              </div>
            </motion.div>

            {/* Téléphone */}
            <motion.div
              className="card p-6 group"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.1 }}
            >
              <div className="flex items-start space-x-4">
                <div className="w-14 h-14 bg-gradient-to-br from-secondary to-black rounded-2xl flex items-center justify-center flex-shrink-0 shadow-elegant">
                  <FaPhone className="text-white w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-black mb-3 font-display group-hover:text-secondary transition-colors duration-300">
                    Téléphone
                  </h3>
                  <div className="text-gray-600 leading-relaxed mb-4">
                    <EditableField
                      value={content.phone}
                      onSave={(newValue) => handleSave("phone", newValue)}
                      placeholder="Entrez le numéro de téléphone"
                      className="text-gray-600 leading-relaxed"
                    />
                  </div>
                  <motion.a
                    href={`tel:${content.phone}`}
                    className="inline-flex items-center text-secondary hover:text-black font-semibold"
                    whileHover={{ scale: 1.05 }}
                  >
                    <FaPhone className="mr-2" />
                    Appeler maintenant
                  </motion.a>
                </div>
              </div>
            </motion.div>

            {/* Email */}
            <motion.div
              className="card p-6 group"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <div className="flex items-start space-x-4">
                <div className="w-14 h-14 bg-gradient-to-br from-secondary to-black rounded-2xl flex items-center justify-center flex-shrink-0 shadow-elegant">
                  <FaEnvelope className="text-white w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-black mb-3 font-display group-hover:text-secondary transition-colors duration-300">
                    Email
                  </h3>
                  <div className="text-gray-600 leading-relaxed mb-4">
                    <EditableField
                      value={content.email}
                      onSave={(newValue) => handleSave("email", newValue)}
                      placeholder="Entrez l'adresse email"
                      className="text-gray-600 leading-relaxed"
                    />
                  </div>
                  <motion.a
                    href={`mailto:${content.email}`}
                    className="inline-flex items-center text-secondary hover:text-black font-semibold"
                    whileHover={{ scale: 1.05 }}
                  >
                    <FaEnvelope className="mr-2" />
                    Envoyer un email
                  </motion.a>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Colonne des horaires */}
          <motion.div
            className="space-y-8"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            {/* Horaires */}
            <motion.div
              className="card p-6"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="flex items-center mb-6">
                <div className="w-14 h-14 bg-gradient-to-br from-secondary to-black rounded-2xl flex items-center justify-center mr-4 shadow-elegant">
                  <FaClock className="text-white w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-black font-display">
                  Horaires d'ouverture
                </h3>
              </div>

              <div className="space-y-3">
                {[
                  { key: "monday", label: "Lundi" },
                  { key: "tuesday", label: "Mardi" },
                  { key: "wednesday", label: "Mercredi" },
                  { key: "thursday", label: "Jeudi" },
                  { key: "friday", label: "Vendredi" },
                  { key: "saturday", label: "Samedi" },
                  { key: "sunday", label: "Dimanche" },
                ].map((day, index) => {
                  const today = new Date();
                  const todayIndex =
                    today.getDay() === 0 ? 6 : today.getDay() - 1;
                  const isToday = index === todayIndex;
                  const hoursValue =
                    content.hours?.[day.key as keyof typeof content.hours] ||
                    "";

                  return (
                    <motion.div
                      key={day.key}
                      className={`flex justify-between p-3 rounded-lg transition-colors duration-300 ${
                        isToday
                          ? "bg-secondary/10 border-l-4 border-secondary"
                          : "hover:bg-gray-50"
                      }`}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <span
                        className={`font-semibold ${isToday ? "text-secondary" : "text-gray-700"}`}
                      >
                        {day.label}
                      </span>
                      <EditableField
                        value={hoursValue}
                        onSave={(newValue) =>
                          handleHoursSave(day.key, newValue)
                        }
                        className={`font-medium ${
                          hoursValue === "Fermé"
                            ? "text-red-600"
                            : isToday
                              ? "text-secondary"
                              : "text-gray-600"
                        }`}
                        placeholder="Horaires"
                      />
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>

          {/* Colonne des réseaux sociaux */}
          <motion.div
            className="space-y-8"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {/* Réseaux sociaux */}
            <motion.div
              className="card p-6"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h3 className="text-xl font-bold text-black mb-6 font-display">
                Suivez-nous
              </h3>
              <div className="flex flex-wrap gap-4">
                {content.socialLinks.facebook && (
                  <motion.a
                    key="Facebook"
                    href={content.socialLinks.facebook}
                    className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center text-white shadow-elegant relative overflow-hidden group"
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.9 }}
                    aria-label="Suivez-nous sur Facebook"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FaFacebookF className="w-6 h-6 relative z-10" />
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-br from-black to-secondary"
                      initial={{ scale: 0 }}
                      whileHover={{ scale: 1 }}
                      transition={{ duration: 0.3 }}
                    />
                  </motion.a>
                )}
                {content.socialLinks.instagram && (
                  <motion.a
                    key="Instagram"
                    href={content.socialLinks.instagram}
                    className="w-16 h-16 bg-gradient-to-br from-pink-600 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-elegant relative overflow-hidden group"
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.9 }}
                    aria-label="Suivez-nous sur Instagram"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FaInstagram className="w-6 h-6 relative z-10" />
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-br from-black to-secondary"
                      initial={{ scale: 0 }}
                      whileHover={{ scale: 1 }}
                      transition={{ duration: 0.3 }}
                    />
                  </motion.a>
                )}
              </div>
              <p className="text-sm text-gray-600 mt-6">
                Retrouvez nos actualités et nos dernières créations
              </p>
              {isEditEnabled && (
                <div className="space-y-4 p-4">
                  <h3 className="text-lg font-semibold text-gray-800">
                    Liens vers les réseaux sociaux
                  </h3>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Lien Instagram
                        <span className="text-gray-400 ml-1">(optionnel)</span>
                      </label>
                      <EditableField
                        value={content.socialLinks?.instagram || ""}
                        onSave={(newValue) =>
                          handleSave("socialLinks", {
                            ...content.socialLinks,
                            instagram: newValue,
                          })
                        }
                        placeholder="https://instagram.com/votre-compte"
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Lien Facebook
                        <span className="text-gray-400 ml-1">(optionnel)</span>
                      </label>
                      <EditableField
                        value={content.socialLinks?.facebook || ""}
                        onSave={(newValue) =>
                          handleSave("socialLinks", {
                            ...content.socialLinks,
                            facebook: newValue,
                          })
                        }
                        placeholder="https://facebook.com/votre-page"
                        className="mt-1"
                      />
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default withTRPCWrapper(ContactSection);
