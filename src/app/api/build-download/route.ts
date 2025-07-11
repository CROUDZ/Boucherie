import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import { readFile, stat } from "fs/promises";
import path from "path";
import archiver from "archiver";
import { createWriteStream } from "fs";

const execAsync = promisify(exec);

export const dynamic = "force-static";

export async function POST(request: NextRequest) {
  try {
    console.log("🚀 Début du processus de build et téléchargement...");

    // 1. Nettoyer complètement le cache et les builds précédents
    console.log("🧹 Nettoyage complet du cache...");
    await execAsync("rm -rf .next .next-cache out node_modules/.cache pages", {
      cwd: process.cwd(),
      timeout: 30000,
    });

    // 2. Nettoyer les processus zombie sans affecter le processus actuel
    console.log("⏹️ Nettoyage des processus...");
    // Ne pas tuer le processus actuel qui sert cette requête
    // await execAsync('pkill -f "next" || true', {
    //   cwd: process.cwd(),
    //   timeout: 10000,
    // });

    // 3. Synchroniser le contenu avant le build
    console.log("📋 Synchronisation du contenu...");
    await execAsync("npm run copy-content", {
      cwd: process.cwd(),
      timeout: 30000,
    });

    // 4. Exécuter le build de production avec export statique
    console.log("🔨 Démarrage du build de production avec export statique...");

    try {
      const { stdout, stderr } = await execAsync("npm run build:static", {
        cwd: process.cwd(),
        timeout: 300000, // 5 minutes timeout
        env: {
          ...process.env,
          NODE_ENV: "production",
          FORCE_STATIC_EXPORT: "true",
        },
        // Augmenter les limites de buffer pour éviter les timeouts
        maxBuffer: 1024 * 1024 * 10, // 10MB
      });

      console.log("✅ Build terminé:", stdout);
      if (stderr) console.warn("⚠️ Warnings du build:", stderr);
    } catch (buildError: any) {
      console.error("❌ Erreur lors du build:", buildError);
      throw new Error(`Échec du build: ${buildError.message}`);
    }

    // 4. Vérifier que le dossier out/ existe
    const outPath = path.join(process.cwd(), "out");
    try {
      await stat(outPath);
      console.log("📁 Dossier out/ trouvé");
    } catch (error) {
      throw new Error(
        "Le dossier out/ n'a pas été généré. Vérifiez la configuration du build statique.",
      );
    }

    // 5. Créer le fichier ZIP
    const zipPath = path.join(process.cwd(), "temp-build.zip");
    console.log("🗜️ Création du fichier ZIP...");

    await new Promise<void>((resolve, reject) => {
      const output = createWriteStream(zipPath);
      const archive = archiver("zip", { zlib: { level: 9 } });

      output.on("close", () => {
        console.log(`✅ ZIP créé: ${archive.pointer()} bytes`);
        resolve();
      });

      archive.on("error", (err: Error) => {
        console.error("❌ Erreur lors de la création du ZIP:", err);
        reject(err);
      });

      archive.pipe(output);
      archive.directory(outPath, false);
      archive.finalize();
    });

    // 6. Lire le fichier ZIP et le retourner
    const zipBuffer = await readFile(zipPath);

    // 7. Nettoyer le fichier temporaire
    try {
      const { unlink } = await import("fs/promises");
      await unlink(zipPath);
    } catch (error) {
      console.warn("⚠️ Impossible de supprimer le fichier temporaire:", error);
    }

    // 8. Retourner le fichier ZIP
    const timestamp = new Date()
      .toISOString()
      .slice(0, 19)
      .replace(/[:.]/g, "-");
    const filename = `boucherie-build-${timestamp}.zip`;

    return new NextResponse(zipBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": zipBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("❌ Erreur lors du build/téléchargement:", error);
    return NextResponse.json(
      {
        error: "Erreur lors du build et téléchargement",
        details: error instanceof Error ? error.message : "Erreur inconnue",
      },
      { status: 500 },
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message:
      "API de build et téléchargement - Utilisez POST pour déclencher le build",
  });
}
