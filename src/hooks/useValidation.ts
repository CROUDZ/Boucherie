import { useCallback } from "react";
import { ContentField, ValidationError } from "@/types/admin";

export const useValidation = () => {
  const validateField = useCallback(
    (field: ContentField): ValidationError | null => {
      const { key, value, validation, required } = field;

      // Vérification requis
      if (required && (!value || value.trim() === "")) {
        return {
          field: key,
          message: `Le champ "${field.label}" est requis`,
        };
      }

      // Si pas de validation spécifiée, le champ est valide
      if (!validation) {
        return null;
      }

      // Validation de longueur minimum
      if (validation.min && value.length < validation.min) {
        return {
          field: key,
          message:
            validation.message ||
            `Le champ "${field.label}" doit contenir au moins ${validation.min} caractères`,
        };
      }

      // Validation de longueur maximum
      if (validation.max && value.length > validation.max) {
        return {
          field: key,
          message:
            validation.message ||
            `Le champ "${field.label}" ne peut pas dépasser ${validation.max} caractères`,
        };
      }

      // Validation pattern (regex)
      if (validation.pattern && value) {
        const regex = new RegExp(validation.pattern);
        if (!regex.test(value)) {
          return {
            field: key,
            message:
              validation.message ||
              `Le format du champ "${field.label}" est invalide`,
          };
        }
      }

      return null;
    },
    [],
  );

  const validateFields = useCallback(
    (fields: ContentField[]): ValidationError[] => {
      const errors: ValidationError[] = [];

      fields.forEach((field) => {
        const error = validateField(field);
        if (error) {
          errors.push(error);
        }
      });

      return errors;
    },
    [validateField],
  );

  const isValidEmail = useCallback((email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }, []);

  const isValidUrl = useCallback((url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    validateField,
    validateFields,
    isValidEmail,
    isValidUrl,
  };
};
