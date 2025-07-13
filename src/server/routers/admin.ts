import { router, publicProcedure } from "../trpc";
import { z } from "zod";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { IncomingMessage } from "http";

export const adminRouter = router({
  checkDownload: publicProcedure.query(async () => {
    try {
      if (process.env.NEXT_PUBLIC_ADMIN_MODE !== "true") {
        return {
          success: false,
          error: "Admin mode not enabled",
          status: 403,
        };
      }

      const buildMetaPath = path.join(
        process.cwd(),
        "public",
        "downloads",
        "build-metadata.json",
      );
      const outPath = path.join(process.cwd(), "out");

      let buildMeta = null;
      let buildExists = false;
      let outExists = false;
      let outSize = 0;
      let fileCount = 0;

      if (fs.existsSync(buildMetaPath)) {
        try {
          buildMeta = JSON.parse(fs.readFileSync(buildMetaPath, "utf8"));
          buildExists = true;
        } catch (error) {
          console.error("Erreur lecture build meta:", error);
        }
      }

      if (fs.existsSync(outPath)) {
        outExists = true;
        try {
          const stats = fs.statSync(outPath);
          if (stats.isDirectory()) {
            interface CountFilesOptions {
              outSize: number;
            }

            function countFiles(
              dir: string,
              options: CountFilesOptions,
            ): number {
              let count = 0;
              const items = fs.readdirSync(dir);
              for (const item of items) {
                const itemPath = path.join(dir, item);
                const stat = fs.statSync(itemPath);
                if (stat.isFile()) {
                  count++;
                  options.outSize += stat.size;
                } else if (stat.isDirectory()) {
                  count += countFiles(itemPath, options);
                }
              }
              return count;
            }
            const options: CountFilesOptions = { outSize: 0 };
            fileCount = countFiles(outPath, options);
            outSize = options.outSize;
          }
        } catch (error) {
          console.error("Erreur analyse dossier out:", error);
        }
      }

      const isReady =
        buildExists && outExists && buildMeta?.success && fileCount > 0;

      return {
        success: true,
        build: {
          exists: buildExists,
          meta: buildMeta,
          isReady: isReady && buildMeta?.success,
          lastBuildTime: buildMeta?.timestamp || null,
        },
        output: {
          exists: outExists,
          path: outPath,
          fileCount: fileCount,
          sizeBytes: outSize,
          sizeMB: Math.round((outSize / 1024 / 1024) * 100) / 100,
        },
        download: {
          ready: isReady,
          message: isReady
            ? "Le téléchargement est prêt"
            : "Générez d'abord un build statique",
        },
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error("[CHECK-DOWNLOAD] Erreur:", error);
      return {
        success: false,
        error: "Erreur lors de la vérification",
        details: error instanceof Error ? error.message : "Erreur inconnue",
        status: 500,
      };
    }
  }),
  downloadBuild: publicProcedure.query(async () => {
    try {
      if (process.env.NEXT_PUBLIC_ADMIN_MODE !== "true") {
        return {
          success: false,
          error: "Admin mode not enabled",
          status: 403,
        };
      }
      const zipPath = path.join(
        process.cwd(),
        "public",
        "downloads",
        "site.zip",
      );
      if (!fs.existsSync(zipPath)) {
        return {
          success: false,
          error: "Le fichier de build ZIP est introuvable",
          status: 404,
        };
      }
      const fileBuffer = fs.readFileSync(zipPath);
      const fileSize = fileBuffer.length;
      const fileBase64 = fileBuffer.toString("base64");
      return {
        success: true,
        filename: "site.zip",
        sizeBytes: fileSize,
        sizeMB: Math.round((fileSize / 1024 / 1024) * 100) / 100,
        fileBase64,
      };
    } catch (error) {
      console.error("[DOWNLOAD-BUILD] Erreur:", error);
      return {
        success: false,
        error: "Erreur lors du téléchargement",
        details: error instanceof Error ? error.message : "Erreur inconnue",
        status: 500,
      };
    }
  }),
  generateBuild: publicProcedure.mutation(async () => {
    const { exec } = require("child_process");
    const { promisify } = require("util");
    const execAsync = promisify(exec);
    const fsPromises = require("fs").promises;
    try {
      if (process.env.NEXT_PUBLIC_ADMIN_MODE !== "true") {
        return {
          success: false,
          error: "Mode admin requis",
          status: 403,
        };
      }
      await execAsync("npm run copy-content");
      await execAsync("node scripts/toggle-admin-apis.js disable");
      await execAsync("FORCE_STATIC_EXPORT=true NEXT_PUBLIC_ADMIN_MODE=false next build");
      await execAsync("node scripts/toggle-admin-apis.js enable");
      const buildTime = new Date().toISOString();
      async function getBuildFiles() {
        try {
          const outDir = path.join(process.cwd(), "out");
          const files = await fsPromises.readdir(outDir, { recursive: true });
          return (files as string[])
            .filter((file: string) => typeof file === "string")
            .slice(0, 20);
        } catch (error) {
          return [];
        }
      }
      const metadata = {
        timestamp: buildTime,
        success: true,
        status: "completed",
        files: await getBuildFiles(),
      };
      const metadataPath = path.join(
        process.cwd(),
        "public",
        "downloads",
        "build-metadata.json",
      );
      await fsPromises.writeFile(
        metadataPath,
        JSON.stringify(metadata, null, 2),
      );
      return {
        success: true,
        message: "Build généré avec succès",
        timestamp: buildTime,
        downloadUrl: "/downloads/site.zip",
        metadata,
      };
    } catch (error) {
      try {
        await execAsync("node scripts/toggle-admin-apis.js enable");
      } catch (e) {}
      return {
        success: false,
        error: error instanceof Error ? error.message : "Erreur inconnue",
        status: 500,
      };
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
        if (process.env.NEXT_PUBLIC_ADMIN_MODE !== "true") {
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
          "header.json",
          "footer.json",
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
        const { file, fileName = "image" } = input;
        const uploadDir = path.join(process.cwd(), "public", "uploads");

        // Créer le dossier s'il n'existe pas
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }

        // 1. Analyser le fileName pour extraire le contexte
        const [jsonName, jsonKey] = fileName.split("-");
        const hasValidContext = jsonName && jsonKey;

        // 2. Supprimer l'ancienne image si contexte valide
        if (hasValidContext) {
          const existingFiles = fs.readdirSync(uploadDir);
          const prefix = `${jsonName}-${jsonKey}-`;

          existingFiles.forEach((existingFile) => {
            const filePath = path.join(uploadDir, existingFile);
            const isOldImage = existingFile.startsWith(prefix);
            const isNotDefault = !existingFile.includes("default-image.webp");

            if (isOldImage && isNotDefault) {
              fs.unlinkSync(filePath);
              console.log(`Deleted old image: ${existingFile}`);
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

        const publicPath = `/uploads/${uniqueFilename}`;

        return {
          success: true,
          message: "Image téléchargée avec succès",
          path: publicPath,
        };
      } catch (error) {
        console.error("Erreur upload:", error);
        return {
          success: false,
          message: "Échec du téléchargement de l'image",
          path: "",
        };
      }
    }),
});

export type AdminRouter = typeof adminRouter;
