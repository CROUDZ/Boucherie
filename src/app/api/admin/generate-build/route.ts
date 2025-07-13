import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs/promises";
import path from "path";

const execAsync = promisify(exec);

export async function GET() {
  return NextResponse.json({
    message: "API Génération Build (mode admin uniquement)",
    adminEnabled: process.env.NEXT_PUBLIC_ADMIN_MODE === "true",
  });
}

export async function POST() {
  try {
    // Vérifier le mode admin
    if (process.env.NEXT_PUBLIC_ADMIN_MODE !== "true") {
      return NextResponse.json(
        {
          success: false,
          error: "Mode admin requis",
        },
        { status: 403 },
      );
    }

    console.log("🚀 [BUILD] Démarrage de la génération du build...");

    // Étape 1: Copier le contenu
    console.log("📦 [BUILD] Copie du contenu...");
    await execAsync("npm run copy-content");

    // Étape 2: Désactiver les routes admin
    console.log("🚫 [BUILD] Admin routes désactivées");
    await execAsync("node scripts/toggle-admin-apis.js disable");

    // Étape 3: Générer le build statique
    console.log("🔨 [BUILD] Génération du build statique...");
    await execAsync(
      "FORCE_STATIC_EXPORT=true NEXT_PUBLIC_ADMIN_MODE=false next build",
    );

    // Étape 4: Réactiver les routes admin
    console.log("✅ [BUILD] Réactivation des routes admin...");
    await execAsync("node scripts/toggle-admin-apis.js enable");
    // Étape 5: Créer les métadonnées de build
    const buildTime = new Date().toISOString();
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
    await fs.writeFile(metadataPath, JSON.stringify(metadata, null, 2));

    console.log("✅ [BUILD] Build terminé avec succès!");

    return NextResponse.json({
      success: true,
      message: "Build généré avec succès",
      timestamp: buildTime,
      downloadUrl: "/downloads/site.zip",
      metadata,
    });
  } catch (error) {
    console.error("❌ [BUILD] Erreur lors de la génération du build:", error);

    // Réactiver les APIs en cas d'erreur
    try {
      console.log("🔄 [BUILD] Réactivation des routes admin après erreur...");
      await execAsync("node scripts/toggle-admin-apis.js enable");
    } catch (e) {
      console.error("❌ [BUILD] Erreur lors de la réactivation des APIs:", e);
    }

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Erreur inconnue",
      },
      { status: 500 },
    );
  }
}

async function getBuildFiles() {
  try {
    const outDir = path.join(process.cwd(), "out");
    const files = await fs.readdir(outDir, { recursive: true });
    return files.filter((file) => typeof file === "string").slice(0, 20); // Limiter à 20 fichiers pour les métadonnées
  } catch (error) {
    console.error("Erreur lors de la lecture des fichiers de build:", error);
    return [];
  }
}
