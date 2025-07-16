import { router, publicProcedure } from "../trpc";
import { z } from "zod";
import fs from "fs";
import path from "path";
import archiver from "archiver";
import { exec } from "child_process";
import { randomUUID } from "crypto";

export const adminRouter = router({
  downloadBuild: publicProcedure.mutation(async () => {
    try {
      console.log("Démarrage du build...");

      // 1. Build avec env spécifique
      await new Promise<void>((resolve, reject) => {
        exec(
          "NODE_ENV=production npm run build:prod",
          {
            env: { ...process.env, NEXT_PUBLIC_ADMIN_MODE: "false" },
          },
          (error, stdout, stderr) => {
            console.log("Build stdout:", stdout);
            console.error("Build stderr:", stderr);

            if (error) {
              console.error("Build error code:", error.code);
              console.error("Build error signal:", error.signal);
              console.error("Build error stack:", error.stack);
              return reject(new Error(`Build failed: ${error.message}`));
            }
            console.log("Build success:", stdout);
            resolve();
          },
        );
      });

      // 2. Création du ZIP
      const outputPath = path.join(process.cwd(), "public", "build.zip");
      await new Promise<void>((resolve, reject) => {
        const output = fs.createWriteStream(outputPath);
        const archive = archiver("zip", { zlib: { level: 9 } });

        output.on("close", resolve);
        archive.on("error", reject);
        archive.pipe(output);
        archive.directory(path.join(process.cwd(), "out"), false);
        archive.finalize();
      });

      return { url: "/build.zip" };
    } catch (error) {
      console.error("Erreur complète:", error);
      throw new Error("Échec de la création du build");
    }
  }),
  saveContent: publicProcedure
    .input(
      z.object({
        fileName: z.string(),
        content: z.any(),
      }),
    )
    .mutation(async ({ input }) => {
      const fs = require("fs/promises");
      const path = require("path");
      try {
        console.log("[saveContent] input:", input);
        if (process.env.NEXT_PUBLIC_ADMIN_MODE !== "true") {
          console.log("[saveContent] Admin mode requis, accès refusé.");
          return {
            success: false,
            error: "Mode admin requis pour sauvegarder le contenu",
            status: 403,
          };
        }
        const { fileName, content } = input;
        console.log("[saveContent] Fichier:", fileName, "Contenu:", content);
        const validFiles = [
          "home.json",
          "about.json",
          "products.json",
          "contact.json",
          "header.json",
          "footer.json",
          "gallery.json",
        ];
        if (!validFiles.includes(fileName)) {
          console.log(`[saveContent] Fichier non autorisé: ${fileName}`);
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
        console.log("[saveContent] Paths:", {
          sourcePath,
          publicPath,
          apiPath,
        });
        await fs.mkdir(contentDir, { recursive: true });
        await fs.mkdir(publicContentDir, { recursive: true });
        await fs.mkdir(publicApiContentDir, { recursive: true });
        await Promise.all([
          fs.writeFile(sourcePath, jsonContent, "utf8"),
          fs.writeFile(publicPath, jsonContent, "utf8"),
          fs.writeFile(apiPath, jsonContent, "utf8"),
        ]);
        console.log(`[saveContent] Contenu sauvegardé pour ${fileName}`);
        return {
          success: true,
          message: `Contenu de ${fileName} sauvegardé avec succès`,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        console.error("[saveContent] Erreur:", error);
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
  uploadImage: publicProcedure
    .input(
      z.object({
        file: z.object({
          name: z.string(),
          type: z.string(),
          size: z.number(),
          data: z.string(), // base64
        }),
        fileName: z.string().optional(),
      }),
    )
    .mutation(async ({ input }) => {
      try {
        console.log("[uploadImage] input:", input);
        const { file, fileName = "image" } = input;
        const uploadDir = path.join(process.cwd(), "public", "uploads");

        // Créer le dossier s'il n'existe pas
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
          console.log("[uploadImage] Dossier uploads créé:", uploadDir);
        }

        // 1. Analyser le fileName pour extraire le contexte
        const [jsonName, jsonKey] = fileName.split("-");
        const hasValidContext = jsonName && jsonKey;
        console.log(
          "[uploadImage] hasValidContext:",
          hasValidContext,
          "jsonName:",
          jsonName,
          "jsonKey:",
          jsonKey,
        );

        // 2. Supprimer l'ancienne image si contexte valide
        if (hasValidContext) {
          const existingFiles = fs.readdirSync(uploadDir);
          const prefix = `${jsonName}-${jsonKey}-`;
          console.log(
            "[uploadImage] Recherche d'anciennes images avec préfixe:",
            prefix,
          );

          existingFiles.forEach((existingFile) => {
            const filePath = path.join(uploadDir, existingFile);
            const isOldImage = existingFile.startsWith(prefix);
            const isNotDefault = !existingFile.includes("default-image.webp");

            if (isOldImage && isNotDefault) {
              fs.unlinkSync(filePath);
              console.log(`[uploadImage] Deleted old image: ${existingFile}`);
            }
          });
        }

        // 3. Uploader la nouvelle image
        const ext = file.name.split(".").pop() || "png";
        const uniqueFilename = hasValidContext
          ? `${jsonName}-${jsonKey}-${randomUUID()}.${ext}` // Format contextuel
          : `${fileName}-${randomUUID()}.${ext}`; // Format générique

        const destination = path.join(uploadDir, uniqueFilename);

        // Convertir base64 en Buffer
        const buffer = Buffer.from(file.data, "base64");
        await fs.promises.writeFile(destination, buffer);
        console.log(`[uploadImage] Nouvelle image sauvegardée: ${destination}`);

        const publicPath = `/uploads/${uniqueFilename}`;

        return {
          success: true,
          message: "Image téléchargée avec succès",
          path: publicPath,
        };
      } catch (error) {
        console.error("[uploadImage] Erreur upload:", error);
        return {
          success: false,
          message: "Échec du téléchargement de l'image",
          path: "",
        };
      }
    }),
});

export type AdminRouter = typeof adminRouter;
