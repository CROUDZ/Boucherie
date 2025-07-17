import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaTimes, FaPlus, FaTrash } from "react-icons/fa";
import EditableField from "../ui/EditableField";

interface LegalField {
  id: string;
  label: string;
  value: string;
  multiline?: boolean;
}

interface ModalProps {
  content: { legal?: { fields?: any } };
  handleSave: (field: string, value: string) => Promise<boolean>;
  handleSaveFields: (fields: LegalField[]) => Promise<boolean>;
  showLegalModal: boolean;
  setShowLegalModal: (show: boolean) => void;
  adminMode?: boolean;
}

const Modal: React.FC<ModalProps> = ({
  content,
  handleSave,
  handleSaveFields,
  showLegalModal,
  setShowLegalModal,
  adminMode = false,
}) => {
  // Fonction pour obtenir les champs par défaut
  const getDefaultFields = (): LegalField[] => [
    {
      id: "companyName",
      label: "Raison sociale",
      value: "Boucherie Artisanale SARL",
    },
  ];

  // Initialisation des champs
  const [fields, setFields] = useState<LegalField[]>(() => {
    try {
      // Si les champs sont stockés dans le contenu
      if (content?.legal?.fields && typeof content.legal.fields === "string") {
        return JSON.parse(content.legal.fields);
      }
      // Si les champs sont déjà un tableau
      else if (Array.isArray(content?.legal?.fields)) {
        return content.legal.fields;
      }
      // Sinon utiliser les champs par défaut
      else {
        return getDefaultFields();
      }
    } catch (e) {
      console.error("Erreur d'initialisation des champs", e);
      return getDefaultFields();
    }
  });

  const handleAddField = async () => {
    const newField: LegalField = {
      id: `field-${Date.now()}`,
      label: "Nouveau champ",
      value: "Contenu du champ",
    };

    const newFields = [...fields, newField];
    setFields(newFields);
    await handleSaveFields(newFields);
  };

  const handleDeleteField = async (id: string) => {
    const newFields = fields.filter((field) => field.id !== id);
    setFields(newFields);
    await handleSaveFields(newFields);
  };

  const handleFieldChange = async (
    id: string,
    value: string,
    isLabel = false,
  ): Promise<boolean> => {
    const newFields = fields.map((field) =>
      field.id === id
        ? { ...field, [isLabel ? "label" : "value"]: value }
        : field,
    );

    setFields(newFields);
    return await handleSaveFields(newFields);
  };

  return (
    <AnimatePresence>
      {showLegalModal && (
        <motion.div
          className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setShowLegalModal(false)}
        >
          <motion.div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[85vh] overflow-hidden"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{
              type: "spring",
              damping: 20,
              stiffness: 300,
            }}
            onClick={(e) => e.stopPropagation()}
          >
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

            <div className="p-6 lg:p-8 max-h-[60vh] overflow-y-auto">
              <div className="space-y-6">
                {fields.map((field) => (
                  <div
                    key={field.id}
                    className={`bg-gray-50 rounded-xl p-6 relative ${
                      field.label.includes("Protection")
                        ? "bg-gradient-to-r from-secondary/10 to-black/10"
                        : ""
                    }`}
                  >
                    {adminMode && (
                      <button
                        onClick={() => handleDeleteField(field.id)}
                        className="absolute top-2 right-2 z-30 bg-red-500 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                        aria-label="Supprimer le champ"
                      >
                        <FaTrash className="w-4 h-4" />
                      </button>
                    )}

                    <h3 className="font-bold text-black mb-3 text-lg">
                      {adminMode ? (
                        <EditableField
                          value={field.label}
                          onSave={(newValue) =>
                            handleFieldChange(field.id, newValue, true)
                          }
                          className="font-bold"
                          placeholder="Titre du champ"
                        />
                      ) : (
                        field.label
                      )}
                    </h3>

                    <EditableField
                      value={field.value}
                      onSave={(newValue) =>
                        handleFieldChange(field.id, newValue)
                      }
                      className="text-gray-700"
                      placeholder="Contenu du champ"
                      multiline={field.multiline}
                    />
                  </div>
                ))}

                {adminMode && (
                  <motion.button
                    onClick={handleAddField}
                    className="w-full py-4 bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
                    whileHover={{ scale: 1.02 }}
                  >
                    <FaPlus className="text-gray-500" />
                    <span className="font-medium text-gray-700">
                      Ajouter un champ
                    </span>
                  </motion.button>
                )}
              </div>
            </div>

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
  );
};

export default Modal;
