/**
 * Utilitaires pour redimensionner et rogner les images côté client
 */

export interface ResizeOptions {
  width: number;
  height: number;
  quality?: number; // 0.1 à 1.0
  format?: "jpeg" | "png" | "webp";
}

/**
 * Redimensionne et rogne une image pour qu'elle s'adapte exactement aux dimensions données
 */
export function resizeImageFile(
  file: File,
  options: ResizeOptions,
): Promise<File> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    if (!ctx) {
      reject(new Error("Canvas context not available"));
      return;
    }

    img.onload = () => {
      try {
        const {
          width: targetWidth,
          height: targetHeight,
          quality = 0.85,
          format = "jpeg",
        } = options;

        // Dimensions de l'image originale
        const originalWidth = img.width;
        const originalHeight = img.height;

        // Calculer le ratio pour couvrir complètement la zone cible (crop)
        const scaleX = targetWidth / originalWidth;
        const scaleY = targetHeight / originalHeight;
        const scale = Math.max(scaleX, scaleY); // Prendre le plus grand pour couvrir

        // Nouvelles dimensions après scale
        const scaledWidth = originalWidth * scale;
        const scaledHeight = originalHeight * scale;

        // Position pour centrer l'image
        const offsetX = (targetWidth - scaledWidth) / 2;
        const offsetY = (targetHeight - scaledHeight) / 2;

        // Configurer le canvas
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        // Dessiner l'image redimensionnée et centrée
        ctx.drawImage(img, offsetX, offsetY, scaledWidth, scaledHeight);

        // Convertir en blob puis en File
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Failed to create blob from canvas"));
              return;
            }

            // Créer un nouveau File avec le même nom mais dimensions modifiées
            const resizedFile = new File([blob], `resized_${file.name}`, {
              type: `image/${format}`,
              lastModified: Date.now(),
            });

            resolve(resizedFile);
          },
          `image/${format}`,
          quality,
        );
      } catch (error) {
        reject(error);
      }
    };

    img.onerror = () => {
      reject(new Error("Failed to load image"));
    };

    // Charger l'image
    img.src = URL.createObjectURL(file);
  });
}

/**
 * Redimensionne une image en gardant les proportions (pas de crop)
 */
export function resizeImageFileProportional(
  file: File,
  maxWidth: number,
  maxHeight: number,
  quality = 0.85,
): Promise<File> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    if (!ctx) {
      reject(new Error("Canvas context not available"));
      return;
    }

    img.onload = () => {
      try {
        // Calculer les nouvelles dimensions en gardant les proportions
        const originalWidth = img.width;
        const originalHeight = img.height;

        const scaleX = maxWidth / originalWidth;
        const scaleY = maxHeight / originalHeight;
        const scale = Math.min(scaleX, scaleY); // Prendre le plus petit pour garder dans les limites

        const newWidth = originalWidth * scale;
        const newHeight = originalHeight * scale;

        // Configurer le canvas
        canvas.width = newWidth;
        canvas.height = newHeight;

        // Dessiner l'image redimensionnée
        ctx.drawImage(img, 0, 0, newWidth, newHeight);

        // Convertir en blob puis en File
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Failed to create blob from canvas"));
              return;
            }

            const resizedFile = new File([blob], `resized_${file.name}`, {
              type: "image/jpeg",
              lastModified: Date.now(),
            });

            resolve(resizedFile);
          },
          "image/jpeg",
          quality,
        );
      } catch (error) {
        reject(error);
      }
    };

    img.onerror = () => {
      reject(new Error("Failed to load image"));
    };

    img.src = URL.createObjectURL(file);
  });
}
