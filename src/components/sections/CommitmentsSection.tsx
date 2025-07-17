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
import React, { useCallback, useState } from "react";
import EditableImage from "../ui/EditableImage";
import EditableField from "../ui/EditableField";
import { trpc } from "@/lib/trpc";
import { withTRPCWrapper } from "@/trpc/client";

const adminMode = process.env.NEXT_PUBLIC_NEXT_PUBLIC_ADMIN_MODE === "true";

interface CommitmentCard {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
}

interface AboutContent {
  title: string;
  description: string;
  aboutImage: string;
  teamImage: string;
  commitments: {
    title: string;
    description: string;
  }[];
  promiseTitle: string;
  promiseDescription: string;
}

const COMMITMENT_ICONS = [
  FaStar,
  FaCertificate,
  FaHammer,
  FaSearch,
  FaHeart,
  FaHandshake,
];

const GRADIENT_CLASSES = [
  "from-yellow-500 to-orange-500",
  "from-green-500 to-emerald-600",
  "from-blue-500 to-cyan-600",
  "from-purple-500 to-violet-600",
  "from-red-500 to-pink-600",
  "from-indigo-500 to-blue-600",
];

const CommitmentsSection: React.FC = () => {
  const { content, loading, error, refetch } =
    useContent<AboutContent>("about.json");
  const [localContent, setLocalContent] = useState<AboutContent | null>(null);

  const saveContentMutation = trpc.admin.saveContent.useMutation();
  const uploadImageMutation = trpc.admin.uploadImage.useMutation();

  // Synchronise le contenu local avec le contenu chargé
  React.useEffect(() => {
    if (content) {
      setLocalContent(content);
    }
  }, [content]);

  const uploadImage = useCallback(
    async (file: File) => {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const base64 = Buffer.from(arrayBuffer).toString("base64");

        const result = await uploadImageMutation.mutateAsync({
          file: {
            name: file.name,
            type: file.type,
            size: file.size,
            data: base64,
          },
          fileName: `about-${Date.now()}`,
        });

        if (!result.success) {
          throw new Error(result.message || "Échec de l'upload");
        }
        return result.path;
      } catch (error) {
        console.error("Erreur upload:", error);
        throw error;
      }
    },
    [uploadImageMutation],
  );

  const handleSave = useCallback(
    async (field: keyof AboutContent, newValue: unknown) => {
      if (!localContent) return false;

      try {
        const updatedContent = { ...localContent, [field]: newValue };
        setLocalContent(updatedContent);

        await saveContentMutation.mutateAsync({
          fileName: "about.json",
          content: updatedContent,
        });

        await refetch();
        return true;
      } catch (error) {
        console.error("❌ Erreur sauvegarde:", error);
        return false;
      }
    },
    [localContent, refetch, saveContentMutation],
  );

  const handleCommitmentUpdate = useCallback(
    async (index: number, field: "title" | "description", value: string) => {
      if (!localContent) return false;

      const updatedCommitments = [...localContent.commitments];
      updatedCommitments[index] = {
        ...updatedCommitments[index],
        [field]: value,
      };

      return handleSave("commitments", updatedCommitments);
    },
    [localContent, handleSave],
  );

  if (loading || !localContent) {
    return (
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary mx-auto" />
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 text-center text-red-600">
          <p>Erreur lors du chargement du contenu</p>
        </div>
      </section>
    );
  }

  const commitments: CommitmentCard[] = localContent.commitments.map(
    (commitment, index) => ({
      ...commitment,
      icon: COMMITMENT_ICONS[index % COMMITMENT_ICONS.length],
      gradient: GRADIENT_CLASSES[index % GRADIENT_CLASSES.length],
    }),
  );

  return (
    <section
      id="engagements"
      className="section-padding bg-gradient-to-br from-gray-50 via-white to-gray-100 relative overflow-hidden"
      aria-label="Nos engagements qualité"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/5 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/5 rounded-full blur-3xl -z-10" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-16 md:mb-20"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            <EditableField
              value={localContent.title || "Nos Engagements"}
              onSave={(val) => handleSave("title", val)}
              placeholder="Titre de la section"
              className="text-3xl md:text-4xl font-bold text-gray-900"
            />
          </h2>

          <div className="w-24 h-1 bg-gradient-to-r from-secondary to-black mx-auto my-6" />

          <p className="text-lg text-gray-700 max-w-3xl mx-auto">
            <EditableField
              value={localContent.description || "Nos valeurs fondamentales"}
              onSave={(val) => handleSave("description", val)}
              placeholder="Description de la section"
              multiline
              className="text-lg text-gray-700"
            />
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <motion.div
            className="space-y-8 md:space-y-12"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <div className="relative rounded-3xl overflow-hidden shadow-xl">
              <EditableImage
                src={localContent.aboutImage || "/default-about.webp"}
                alt="Notre boucherie"
                className="w-full h-64 md:h-80 object-cover"
                onImageChange={(url) => handleSave("aboutImage", url)}
                uploadMutation={uploadImage}
              />
            </div>

            <div className="relative rounded-3xl overflow-hidden shadow-xl">
              <EditableImage
                src={localContent.teamImage || "/default-team.webp"}
                alt="Notre équipe"
                className="w-full h-64 md:h-80 object-cover"
                onImageChange={(url) => handleSave("teamImage", url)}
                uploadMutation={uploadImage}
              />
            </div>
          </motion.div>

          <div className="space-y-6">
            {commitments.map((commitment, index) => (
              <motion.div
                key={index}
                className="group relative"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 h-full relative overflow-hidden">
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${commitment.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500 -z-10`}
                  />

                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-gradient-to-br from-secondary to-black rounded-xl flex items-center justify-center shadow-lg">
                        <commitment.icon className="text-white text-lg" />
                      </div>
                    </div>

                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-secondary transition-colors">
                        <EditableField
                          value={commitment.title || `Engagement ${index + 1}`}
                          onSave={(val) =>
                            handleCommitmentUpdate(index, "title", val)
                          }
                          placeholder="Titre engagement"
                          className="text-lg font-bold text-gray-900"
                        />
                      </h3>
                      <p className="text-gray-700 text-base">
                        <EditableField
                          value={
                            commitment.description ||
                            `Description de l'engagement ${index + 1}`
                          }
                          onSave={(val) =>
                            handleCommitmentUpdate(index, "description", val)
                          }
                          placeholder="Description engagement"
                          multiline
                          className="text-gray-700 text-base"
                        />
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <motion.div
          className="relative"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="bg-gradient-to-r from-secondary via-black to-secondary rounded-3xl p-1 shadow-xl">
            <div className="bg-white rounded-3xl p-8 lg:p-12 text-center">
              <motion.div
                className="w-20 h-20 bg-gradient-to-br from-secondary to-black rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 6, repeat: Infinity }}
              >
                <FaHandshake className="text-white text-3xl" />
              </motion.div>

              <h3 className="text-2xl lg:text-3xl font-bold mb-6 text-gray-900">
                <EditableField
                  value={localContent.promiseTitle || "Notre Promesse"}
                  onSave={(val) => handleSave("promiseTitle", val)}
                  placeholder="Titre promesse"
                  className="text-2xl lg:text-3xl font-bold text-gray-900"
                />
              </h3>

              <p className="text-lg text-gray-700 max-w-4xl mx-auto mb-8">
                <EditableField
                  value={
                    localContent.promiseDescription ||
                    "Votre satisfaction et confiance sont notre priorité absolue"
                  }
                  onSave={(val) => handleSave("promiseDescription", val)}
                  placeholder="Description promesse"
                  multiline
                  className="text-lg text-gray-700"
                />
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
                {[1, 2, 3].map((statIndex) => (
                  <div key={statIndex} className="text-center py-2">
                    <div className="text-2xl font-bold text-secondary mb-1">
                      <EditableField
                        value={
                          (localContent[
                            `stat${statIndex}Value` as keyof AboutContent
                          ] as string) || "0"
                        }
                        onSave={(val) =>
                          handleSave(
                            `stat${statIndex}Value` as keyof AboutContent,
                            val,
                          )
                        }
                        placeholder="Valeur"
                        className="text-2xl font-bold text-secondary"
                      />
                    </div>
                    <div className="text-gray-700 font-medium">
                      <EditableField
                        value={
                          (localContent[
                            `stat${statIndex}Label` as keyof AboutContent
                          ] as string) || "Label"
                        }
                        onSave={(val) =>
                          handleSave(
                            `stat${statIndex}Label` as keyof AboutContent,
                            val,
                          )
                        }
                        placeholder="Label"
                        className="text-gray-700 font-medium"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default withTRPCWrapper(CommitmentsSection);
