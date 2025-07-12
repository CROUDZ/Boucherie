"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  FaPhone,
  FaMapMarkerAlt,
  FaClock,
  FaInstagram,
  FaFacebookF,
  FaWhatsapp,
  FaEnvelope,
  FaUser,
  FaPaperPlane,
  FaLocationArrow,
  FaCommentDots,
} from "react-icons/fa";
import { useContent } from "@/hooks/useContent";
import { ContactContent } from "@/types/content";
import { useAdmin } from "@/contexts/AdminContext";
import EditableField from "../ui/EditableField";
import EditableImage from "../ui/EditableImage";

interface FormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

const ContactSection = () => {
  const { content, loading, error, refetch } =
    useContent<ContactContent>("contact.json");
  const { setHasUnsavedChanges, setLastSaved, previewMode } = useAdmin();

  const handleSave = async (field: string, newValue: string) => {
    try {
      console.log(`Sauvegarde ${field}:`, newValue);

      const response = await fetch("/api/save-content/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          file: "contact",
          field: field,
          value: newValue,
        }),
      });

      if (response.ok) {
        setHasUnsavedChanges(false);
        setLastSaved(new Date());
        console.log(`✅ ${field} sauvegardé avec succès`);
        // Rafraîchir le contenu pour synchroniser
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

  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "success" | "error"
  >("idle");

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

  const openingHours = [
    { day: "Lundi", hours: "Fermé", isToday: false },
    { day: "Mardi", hours: "8h00 - 12h30 | 15h00 - 19h00", isToday: false },
    { day: "Mercredi", hours: "8h00 - 12h30 | 15h00 - 19h00", isToday: true },
    { day: "Jeudi", hours: "8h00 - 12h30 | 15h00 - 19h00", isToday: false },
    { day: "Vendredi", hours: "8h00 - 12h30 | 15h00 - 19h00", isToday: false },
    { day: "Samedi", hours: "8h00 - 19h00", isToday: false },
    { day: "Dimanche", hours: "8h00 - 12h30", isToday: false },
  ];

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulation d'envoi du formulaire
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      setSubmitStatus("success");
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    } catch (err) {
      console.error("Erreur lors de l'envoi:", err);
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setSubmitStatus("idle"), 5000);
    }
  };

  return (
    <section
      id="contact"
      className="section-padding bg-gradient-to-br from-gray-50 via-white to-gray-100 relative overflow-hidden"
      onPaste={(e) => {
        const items = e.clipboardData?.items;
        if (items) {
          for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf("image") !== -1) {
              const file = items[i].getAsFile();
              if (file) {
                // Upload direct de l'image collée
                const uploadImage = async (imageFile: File) => {
                  if (!imageFile.type.startsWith("image/")) return;
                  if (imageFile.size > 5 * 1024 * 1024) return;

                  try {
                    const formData = new FormData();
                    formData.append("file", imageFile);

                    const response = await fetch("/api/upload-image", {
                      method: "POST",
                      body: formData,
                    });

                    if (response.ok) {
                      const result = await response.json();
                      await handleSave("contactImage", result.imageUrl);
                    }
                  } catch (error) {
                    console.error("Erreur upload:", error);
                  }
                };
                uploadImage(file);
              }
            }
          }
        }
      }}
    >
      {/* Éléments décoratifs */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/5 rounded-full blur-3xl"></div>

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
            <FaCommentDots className="mr-2" />
            Restons en contact
          </motion.div>

          <h2 className="section-title">{content.title}</h2>

          <div className="w-24 h-1 bg-gradient-to-r from-secondary to-black mx-auto mb-8"></div>

          <p className="section-subtitle">
            Retrouvez-nous en boutique ou contactez-nous pour toute information,
            commande spéciale ou conseil personnalisé
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Formulaire de contact amélioré */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="card p-8 lg:p-10">
              <div className="flex items-center mb-8">
                <div className="w-12 h-12 bg-gradient-to-br from-secondary to-black rounded-2xl flex items-center justify-center mr-4">
                  <FaPaperPlane className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl lg:text-3xl font-bold text-black font-display">
                    Envoyez-nous un message
                  </h3>
                  <p className="text-gray-600">
                    Nous vous répondrons dans les plus brefs délais
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <label
                      htmlFor="name"
                      className="block text-sm font-semibold text-gray-700 mb-3"
                    >
                      Nom complet *
                    </label>
                    <div className="relative group">
                      <FaUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-secondary transition-colors duration-300" />
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-0 focus:border-secondary transition-all duration-300 font-medium"
                        placeholder="Votre nom"
                      />
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <label
                      htmlFor="email"
                      className="block text-sm font-semibold text-gray-700 mb-3"
                    >
                      Email *
                    </label>
                    <div className="relative group">
                      <FaEnvelope className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-secondary transition-colors duration-300" />
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-0 focus:border-secondary transition-all duration-300 font-medium"
                        placeholder="votre.email@exemple.com"
                      />
                    </div>
                  </motion.div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <label
                      htmlFor="phone"
                      className="block text-sm font-semibold text-gray-700 mb-3"
                    >
                      Téléphone
                    </label>
                    <div className="relative group">
                      <FaPhone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-secondary transition-colors duration-300" />
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-0 focus:border-secondary transition-all duration-300 font-medium"
                        placeholder="01 23 45 67 89"
                      />
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <label
                      htmlFor="subject"
                      className="block text-sm font-semibold text-gray-700 mb-3"
                    >
                      Sujet *
                    </label>
                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-0 focus:border-secondary transition-all duration-300 font-medium"
                    >
                      <option value="">Choisissez un sujet</option>
                      <option value="information">Demande d'information</option>
                      <option value="commande">Commande spéciale</option>
                      <option value="reservation">Réservation</option>
                      <option value="autre">Autre</option>
                    </select>
                  </motion.div>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <label
                    htmlFor="message"
                    className="block text-sm font-semibold text-gray-700 mb-3"
                  >
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                    rows={6}
                    className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-0 focus:border-secondary transition-all duration-300 resize-none font-medium"
                    placeholder="Décrivez votre demande en détail..."
                  />
                </motion.div>

                {submitStatus === "success" && (
                  <motion.div
                    className="bg-green-50 border-2 border-green-200 rounded-xl p-4 text-green-700 font-medium"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    ✓ Votre message a été envoyé avec succès ! Nous vous
                    répondrons rapidement.
                  </motion.div>
                )}

                {submitStatus === "error" && (
                  <motion.div
                    className="bg-red-50 border-2 border-red-200 rounded-xl p-4 text-red-700 font-medium"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    ✗ Une erreur est survenue. Veuillez réessayer ou nous
                    appeler directement.
                  </motion.div>
                )}

                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-secondary to-black text-white px-8 py-4 rounded-xl font-semibold text-lg flex items-center justify-center relative overflow-hidden group"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-black to-secondary"
                    initial={{ x: "100%" }}
                    whileHover={{ x: 0 }}
                    transition={{ duration: 0.3 }}
                  />
                  <span className="relative z-10 flex items-center">
                    {isSubmitting ? (
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-2" />
                    ) : (
                      <FaPaperPlane className="mr-3" />
                    )}
                    {isSubmitting ? "Envoi en cours..." : "Envoyer le message"}
                  </span>
                </motion.button>
              </form>
            </div>
          </motion.div>

          {/* Informations de contact améliorées */}
          <div className="space-y-6">
            {/* Image de contact */}
            <motion.div
              className="relative rounded-3xl overflow-hidden shadow-elegant"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <EditableImage
                src={content.contactImage || "/default-image.webp"}
                alt="Notre boutique"
                className="w-full h-48 object-cover"
                placeholder="Cliquer pour changer l'image de la boutique"
                onImageChange={async (newImageUrl) => {
                  await handleSave("contactImage", newImageUrl);
                }}
              />
            </motion.div>

            {/* Adresse */}
            <motion.div
              className="card p-6 group"
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              whileHover={{ y: -4 }}
            >
              <div className="flex items-start space-x-4">
                <motion.div
                  className="w-14 h-14 bg-gradient-to-br from-secondary to-black rounded-2xl flex items-center justify-center flex-shrink-0 shadow-elegant"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ duration: 0.3 }}
                >
                  <FaMapMarkerAlt className="text-white w-6 h-6" />
                </motion.div>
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
                    href="https://maps.google.com/?q=123+Rue+de+la+Boucherie+Paris"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-secondary hover:text-black font-semibold"
                    whileHover={{ scale: 1.05 }}
                  >
                    <FaLocationArrow className="mr-2" />
                    Voir sur Google Maps
                  </motion.a>
                </div>
              </div>
            </motion.div>

            {/* Téléphone */}
            <motion.div
              className="card p-6 group"
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.1 }}
              whileHover={{ y: -4 }}
            >
              <div className="flex items-start space-x-4">
                <motion.div
                  className="w-14 h-14 bg-gradient-to-br from-secondary to-black rounded-2xl flex items-center justify-center flex-shrink-0 shadow-elegant"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ duration: 0.3 }}
                >
                  <FaPhone className="text-white w-6 h-6" />
                </motion.div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-black mb-3 font-display group-hover:text-secondary transition-colors duration-300">
                    Téléphone
                  </h3>
                  <div className="text-2xl text-secondary hover:text-black font-bold block mb-2">
                    <EditableField
                      value={content.phone}
                      onSave={(newValue) => handleSave("phone", newValue)}
                      placeholder="Entrez le numéro de téléphone"
                      className="text-2xl text-secondary hover:text-black font-bold"
                    />
                  </div>
                  <p className="text-sm text-gray-500">Du mardi au dimanche</p>
                </div>
              </div>
            </motion.div>

            {/* Horaires */}
            <motion.div
              className="card p-6"
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <div className="flex items-center mb-6">
                <motion.div
                  className="w-14 h-14 bg-gradient-to-br from-secondary to-black rounded-2xl flex items-center justify-center mr-4 shadow-elegant"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ duration: 0.3 }}
                >
                  <FaClock className="text-white w-6 h-6" />
                </motion.div>
                <h3 className="text-xl font-bold text-black font-display">
                  Horaires d'ouverture
                </h3>
              </div>

              <div className="space-y-3">
                {openingHours.map((schedule, index) => (
                  <motion.div
                    key={index}
                    className={`flex justify-between p-3 rounded-lg transition-colors duration-300 ${
                      schedule.isToday
                        ? "bg-secondary/10 border-l-4 border-secondary"
                        : "hover:bg-gray-50"
                    }`}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <span
                      className={`font-semibold ${schedule.isToday ? "text-secondary" : "text-gray-700"}`}
                    >
                      {schedule.day}
                    </span>
                    <span
                      className={`font-medium ${
                        schedule.hours === "Fermé"
                          ? "text-red-600"
                          : schedule.isToday
                            ? "text-secondary"
                            : "text-gray-600"
                      }`}
                    >
                      {schedule.hours}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Réseaux sociaux */}
            <motion.div
              className="card p-6"
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <h3 className="text-xl font-bold text-black mb-6 font-display">
                Suivez-nous
              </h3>
              <div className="flex space-x-4">
                {[
                  {
                    icon: FaFacebookF,
                    href: "#",
                    label: "Facebook",
                    color: "from-blue-600 to-blue-700",
                  },
                  {
                    icon: FaInstagram,
                    href: "#",
                    label: "Instagram",
                    color: "from-pink-600 to-purple-600",
                  },
                  {
                    icon: FaWhatsapp,
                    href: "#",
                    label: "WhatsApp",
                    color: "from-green-600 to-green-700",
                  },
                ].map((social) => (
                  <motion.a
                    key={social.label}
                    href={social.href}
                    className={`w-12 h-12 bg-gradient-to-br ${social.color} rounded-xl flex items-center justify-center text-white shadow-elegant relative overflow-hidden group`}
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.9 }}
                    aria-label={`Suivez-nous sur ${social.label}`}
                  >
                    <social.icon className="w-5 h-5 relative z-10" />
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-br from-black to-secondary"
                      initial={{ scale: 0 }}
                      whileHover={{ scale: 1 }}
                      transition={{ duration: 0.3 }}
                    />
                  </motion.a>
                ))}
              </div>
              <p className="text-sm text-gray-600 mt-4">
                Retrouvez nos actualités et nos dernières créations
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
