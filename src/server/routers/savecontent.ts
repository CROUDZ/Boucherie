import { router, publicProcedure } from "../trpc";
import { z } from "zod";

const saveContentInput = z.object({
  fileName: z.string(),
  content: z.any(),
});

export const saveContentRouter = router({
  saveContent: publicProcedure
    .input(saveContentInput)
    .mutation(async ({ input }) => {
      const fs = require("fs/promises");
      const path = require("path");
      try {
        if (process.env.ADMIN_MODE !== "true") {
          return {
            success: false,
            error: "Mode admin requis pour sauvegarder le contenu",
            status: 403,
          };
        }
        const { fileName, content } = input;
        const validFiles = [
          "home.json",
          "about.json",
          "products.json",
          "contact.json",
        ];
        if (!validFiles.includes(fileName)) {
          return {
            success: false,
            error: `Fichier non autorisé. Fichiers valides: ${validFiles.join(", ")}`,
            status: 400,
          };
        }
        const contentDir = path.join(process.cwd(), "content");
        const publicContentDir = path.join(process.cwd(), "public", "content");
        const publicApiContentDir = path.join(
          process.cwd(),
          "public",
          "api",
          "content",
        );
        const sourcePath = path.join(contentDir, fileName);
        const publicPath = path.join(publicContentDir, fileName);
        const apiPath = path.join(publicApiContentDir, fileName);
        const jsonContent = JSON.stringify(content, null, 2);
        await fs.mkdir(contentDir, { recursive: true });
        await fs.mkdir(publicContentDir, { recursive: true });
        await fs.mkdir(publicApiContentDir, { recursive: true });
        await Promise.all([
          fs.writeFile(sourcePath, jsonContent, "utf8"),
          fs.writeFile(publicPath, jsonContent, "utf8"),
          fs.writeFile(apiPath, jsonContent, "utf8"),
        ]);
        return {
          success: true,
          message: `Contenu de ${fileName} sauvegardé avec succès`,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        return {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : "Erreur inconnue lors de la sauvegarde",
          status: 500,
        };
      }
    }),
});

export type SaveContentRouter = typeof saveContentRouter;
