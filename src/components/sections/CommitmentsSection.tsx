"use client";

import { motion } from "framer-motion";
import {
  FaStar,
  FaCertificate,
  FaHammer,
  FaSearch,
  FaHeart,
  FaHandshake,
} from "react-icons/fa";
import { useContent } from "@/hooks/useContent";
import { AboutContent } from "@/types/content";
import { useAdmin } from "@/contexts/AdminContext";
import EditableImage from "../ui/EditableImage";
import EditableField from "../ui/EditableField";
import { vercelContentManager } from "@/lib/vercel-content-manager";

interface Commitment {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
}

const CommitmentsSection: React.FC = () => {
  const { content, loading, error, refetch } =
    useContent<AboutContent>("about.json");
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
          file: "about",
          field: field,
          value: newValue,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        
        // Si c'est Vercel (changement temporaire), ajouter au gestionnaire temporaire
        if (result.temporaryChange) {
          vercelContentManager.addChange("about", field, newValue);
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
        console.error(`❌ Erreur lors de la sauvegarde de ${field}`);
        return false;
      }
    } catch (error) {
      console.error(`❌ Erreur lors de la sauvegarde de ${field}:`, error);
      return false;
    }
  };

  // Icônes par défaut pour les engagements
  const defaultIcons = [
    FaStar,
    FaCertificate,
    FaHammer,
    FaSearch,
    FaHeart,
    FaHandshake,
  ];
  const defaultGradients = [
    "from-yellow-500 to-orange-500",
    "from-green-500 to-emerald-600",
    "from-blue-500 to-cyan-600",
    "from-purple-500 to-violet-600",
    "from-red-500 to-pink-600",
    "from-indigo-500 to-blue-600",
  ];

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

  const commitments: Commitment[] = content.commitments.map(
    (commitment, index) => ({
      title: commitment.title,
      description: commitment.description,
      icon: defaultIcons[index % defaultIcons.length],
      gradient: defaultGradients[index % defaultGradients.length],
    }),
  );

  return (
    <section
      id="engagements"
      className="section-padding bg-gradient-to-br from-gray-50 via-white to-gray-100 relative overflow-hidden"
      aria-label="Nos engagements qualité"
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
          <h2 className="section-title">
            <EditableField
              value={content.title || ""}
              onSave={(newValue) => handleSave("title", newValue)}
              className="section-title"
              placeholder="Titre de la section"
            />
          </h2>

          <div className="w-24 h-1 bg-gradient-to-r from-secondary to-black mx-auto mb-8"></div>

          <p className="section-subtitle">
            <EditableField
              value={content.description || ""}
              onSave={(newValue) => handleSave("description", newValue)}
              className="section-subtitle"
              placeholder="Description de la section"
              multiline
            />
          </p>
        </motion.div>

        {/* Grille d'engagements améliorée */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Section images à gauche */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="space-y-6">
              <div className="relative rounded-3xl overflow-hidden shadow-elegant">
                <EditableImage
                  src={content.aboutImage || "/default-image.webp"}
                  alt="Notre boucherie"
                  className="w-full h-64 object-cover"
                  placeholder="Ajouter une image de la boucherie"
                  onImageChange={async (newImageUrl) => {
                    await handleSave("aboutImage", newImageUrl);
                  }}
                />
              
              </div>

              <div className="relative rounded-3xl overflow-hidden shadow-elegant">
                <EditableImage
                  src={content.teamImage || "/default-image.webp"}
                  alt="Notre équipe"
                  className="w-full h-48 object-cover"
                  placeholder="Ajouter une image de l'équipe"
                  onImageChange={async (newImageUrl) => {
                    await handleSave("teamImage", newImageUrl);
                  }}
                />

              </div>
            </div>
          </motion.div>

          {/* Section engagements à droite */}
          <div className="space-y-6">
            {commitments.map((commitment, index) => {
              const IconComponent = commitment.icon;
              return (
                <motion.div
                  key={index}
                  className="group relative"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <motion.div
                    className="card p-6 h-full relative overflow-hidden"
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* Gradient animé au hover */}
                    <motion.div
                      className={`absolute inset-0 bg-gradient-to-br ${commitment.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}
                    />

                    <div className="relative z-10 flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <motion.div
                          className="relative"
                          whileHover={{ scale: 1.1 }}
                          transition={{ duration: 0.3 }}
                        >
                          <div className="w-12 h-12 bg-gradient-to-br from-secondary to-black rounded-xl flex items-center justify-center shadow-elegant">
                            <IconComponent className="w-6 h-6 text-white" />
                          </div>
                        </motion.div>
                      </div>

                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-black mb-2 group-hover:text-secondary transition-colors duration-300 font-display">
                          <EditableField
                            value={commitment.title || ""}
                            onSave={async (newValue) => {
                              const updatedCommitments = [
                                ...content.commitments,
                              ];
                              updatedCommitments[index] = {
                                ...updatedCommitments[index],
                                title: newValue,
                              };
                              return await handleSave(
                                "commitments",
                                JSON.stringify(updatedCommitments),
                              );
                            }}
                            className="text-lg font-bold text-black mb-2 group-hover:text-secondary transition-colors duration-300 font-display"
                            placeholder="Titre de l'engagement"
                          />
                        </h3>
                        <p className="text-gray-600 text-sm leading-relaxed">
                          <EditableField
                            value={commitment.description || ""}
                            onSave={async (newValue) => {
                              const updatedCommitments = [
                                ...content.commitments,
                              ];
                              updatedCommitments[index] = {
                                ...updatedCommitments[index],
                                description: newValue,
                              };
                              return await handleSave(
                                "commitments",
                                JSON.stringify(updatedCommitments),
                              );
                            }}
                            className="text-gray-600 text-sm leading-relaxed"
                            placeholder="Description de l'engagement"
                            multiline
                          />
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Section de promesse améliorée */}
        <motion.div
          className="relative"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <div className="bg-gradient-to-r from-secondary via-black to-secondary rounded-3xl p-1">
            <div className="bg-white rounded-3xl p-8 lg:p-12 text-center">
              <motion.div
                className="w-20 h-20 bg-gradient-to-br from-secondary to-black rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-elegant"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <FaHandshake className="w-10 h-10 text-white" />
              </motion.div>

              <h3 className="text-3xl lg:text-4xl font-bold mb-6 font-display text-black">
                <EditableField
                  value={(content as any).promiseTitle || "Notre Promesse"}
                  onSave={(newValue) => handleSave("promiseTitle", newValue)}
                  className="text-3xl lg:text-4xl font-bold mb-6 font-display text-black"
                  placeholder="Titre de la promesse"
                />
              </h3>

              <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed mb-8">
                <EditableField
                  value={
                    (content as any).promiseDescription ||
                    "Chaque produit que nous proposons reflète notre passion pour l'excellence et notre respect des traditions bouchères. Votre satisfaction et votre confiance sont notre priorité absolue, aujourd'hui et pour les générations futures."
                  }
                  onSave={(newValue) =>
                    handleSave("promiseDescription", newValue)
                  }
                  className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed mb-8"
                  placeholder="Description de la promesse"
                  multiline
                />
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
                <div className="text-center">
                  <div className="text-3xl font-bold text-secondary mb-2">
                    <EditableField
                      value={(content as any).stat1Value || "20+"}
                      onSave={(newValue) => handleSave("stat1Value", newValue)}
                      className="text-3xl font-bold text-secondary mb-2"
                      placeholder="Valeur statistique 1"
                    />
                  </div>
                  <div className="text-gray-600 font-medium">
                    <EditableField
                      value={
                        (content as any).stat1Label || "Années d'expérience"
                      }
                      onSave={(newValue) => handleSave("stat1Label", newValue)}
                      className="text-gray-600 font-medium"
                      placeholder="Label statistique 1"
                    />
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-secondary mb-2">
                    <EditableField
                      value={(content as any).stat2Value || "100%"}
                      onSave={(newValue) => handleSave("stat2Value", newValue)}
                      className="text-3xl font-bold text-secondary mb-2"
                      placeholder="Valeur statistique 2"
                    />
                  </div>
                  <div className="text-gray-600 font-medium">
                    <EditableField
                      value={
                        (content as any).stat2Label || "Satisfaction client"
                      }
                      onSave={(newValue) => handleSave("stat2Label", newValue)}
                      className="text-gray-600 font-medium"
                      placeholder="Label statistique 2"
                    />
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-secondary mb-2">
                    <EditableField
                      value={(content as any).stat3Value || "24h"}
                      onSave={(newValue) => handleSave("stat3Value", newValue)}
                      className="text-3xl font-bold text-secondary mb-2"
                      placeholder="Valeur statistique 3"
                    />
                  </div>
                  <div className="text-gray-600 font-medium">
                    <EditableField
                      value={
                        (content as any).stat3Label || "Fraîcheur garantie"
                      }
                      onSave={(newValue) => handleSave("stat3Label", newValue)}
                      className="text-gray-600 font-medium"
                      placeholder="Label statistique 3"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CommitmentsSection;
