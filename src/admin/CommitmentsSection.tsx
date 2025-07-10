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
import { useAdminContent } from "@/hooks/useAdminContent";
import EditableField from "@/components/EditableField";
import AdminControls from "@/components/AdminControls";
import { useCallback } from "react";

interface Commitment {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
}

const CommitmentsSection: React.FC = () => {
  const { content, loading, error, updateField, saveContent, saving } = useAdminContent("about");

  // Fonction de sauvegarde pour les champs
  const handleSaveField = useCallback(async (field: string, value: unknown) => {
    const newContent = updateField(field, value);
    return await saveContent(newContent);
  }, [updateField, saveContent]);

  // Fonction pour sauvegarder un engagement spécifique
  const handleSaveCommitment = useCallback(async (index: number, field: string, value: string) => {
    const currentCommitments = Array.isArray(content.commitments) ? content.commitments : [];
    const newCommitments = [...currentCommitments];
    const currentCommitment = newCommitments[index] as Record<string, string> || {};
    newCommitments[index] = { ...currentCommitment, [field]: value };
    const newContent = updateField('commitments', newCommitments);
    return await saveContent(newContent);
  }, [content.commitments, updateField, saveContent]);

  // Fonction pour ajouter un nouvel engagement
  const handleAddCommitment = useCallback(async () => {
    const currentCommitments = Array.isArray(content.commitments) ? content.commitments : [];
    const newCommitments = [...currentCommitments];
    newCommitments.push({
      title: "Nouvel engagement",
      description: "Description du nouvel engagement"
    });
    const newContent = updateField('commitments', newCommitments);
    await saveContent(newContent);
  }, [content.commitments, updateField, saveContent]);

  // Fonction pour supprimer un engagement
  const handleRemoveCommitment = useCallback(async (index: number) => {
    const currentCommitments = Array.isArray(content.commitments) ? content.commitments : [];
    const newCommitments = [...currentCommitments];
    newCommitments.splice(index, 1);
    const newContent = updateField('commitments', newCommitments);
    await saveContent(newContent);
  }, [content.commitments, updateField, saveContent]);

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

  const commitmentsArray = Array.isArray(content.commitments) ? content.commitments : [];
  const contentTitle = typeof content.title === 'string' ? content.title : '';
  const contentDescription = typeof content.description === 'string' ? content.description : '';

  const commitments: Commitment[] = commitmentsArray.map(
    (commitment: { title: string; description: string }, index: number) => ({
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
          <motion.div
            className="inline-flex items-center bg-secondary/10 text-secondary px-6 py-2 rounded-full font-medium mb-6"
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <FaHeart className="mr-2" />
            Nos Valeurs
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
          onAddItem={handleAddCommitment}
          onRemoveItem={handleRemoveCommitment}
          itemCount={commitments.length}
          label="Engagement"
          saving={saving}
        />

        {/* Grille d'engagements améliorée */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          {commitments.map((commitment, index) => {
            const IconComponent = commitment.icon;
            return (
              <motion.div
                key={index}
                className="group relative"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
              >
                <motion.div
                  className="card p-8 h-full relative overflow-hidden"
                  whileHover={{ y: -8 }}
                  transition={{ duration: 0.3 }}
                  role="article"
                  aria-labelledby={`commitment-${index}`}
                >
                  {/* Gradient animé au hover */}
                  <motion.div
                    className={`absolute inset-0 bg-gradient-to-br ${commitment.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}
                  />

                  <div className="relative z-10 flex items-start space-x-6">
                    <div className="flex-shrink-0">
                      <motion.div
                        className="relative"
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="w-16 h-16 bg-gradient-to-br from-secondary to-black rounded-2xl flex items-center justify-center shadow-elegant group-hover:shadow-strong transition-shadow duration-300">
                          <IconComponent
                            className="w-8 h-8 text-white"
                            aria-hidden="true"
                          />
                        </div>
                        {/* Point décoratif */}
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-secondary rounded-full group-hover:scale-125 transition-transform duration-300"></div>
                      </motion.div>
                    </div>

                    <div className="flex-1">
                      <div className="mb-4">
                        <EditableField
                          value={commitmentsArray[index]?.title || ''}
                          onSave={(value) => handleSaveCommitment(index, 'title', value)}
                          label={`Titre de l'engagement ${index + 1}`}
                          className="text-xl lg:text-2xl font-bold text-black group-hover:text-secondary transition-colors duration-300 font-display"
                          saving={saving}
                        />
                      </div>
                      <div className="mb-4">
                        <EditableField
                          value={commitmentsArray[index]?.description || ''}
                          onSave={(value) => handleSaveCommitment(index, 'description', value)}
                          label={`Description de l'engagement ${index + 1}`}
                          className="text-gray-600 leading-relaxed text-lg"
                          multiline
                          saving={saving}
                        />
                      </div>

                      {/* Barre de progression décorative */}
                      <motion.div
                        className="mt-4 h-1 bg-gray-200 rounded-full overflow-hidden"
                        initial={{ width: 0 }}
                        whileInView={{ width: "100%" }}
                        transition={{ duration: 1, delay: index * 0.2 }}
                      >
                        <motion.div
                          className={`h-full bg-gradient-to-r ${commitment.gradient} rounded-full`}
                          initial={{ width: 0 }}
                          whileInView={{ width: "85%" }}
                          transition={{
                            duration: 1.5,
                            delay: index * 0.2 + 0.5,
                          }}
                        />
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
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
                Notre <span className="text-secondary">Promesse</span>
              </h3>

              <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed mb-8">
                Chaque produit que nous proposons reflète notre passion pour
                l'excellence et notre respect des traditions bouchères. Votre
                satisfaction et votre confiance sont notre priorité absolue,
                aujourd'hui et pour les générations futures.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
                <div className="text-center">
                  <div className="text-3xl font-bold text-secondary mb-2">
                    20+
                  </div>
                  <div className="text-gray-600 font-medium">
                    Années d'expérience
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-secondary mb-2">
                    100%
                  </div>
                  <div className="text-gray-600 font-medium">
                    Satisfaction client
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-secondary mb-2">
                    24h
                  </div>
                  <div className="text-gray-600 font-medium">
                    Fraîcheur garantie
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
