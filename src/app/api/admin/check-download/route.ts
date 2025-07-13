import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Vérifier que nous sommes en mode admin
    if (process.env.NEXT_PUBLIC_ADMIN_MODE !== "true") {
      return NextResponse.json(
        { success: false, error: "Admin mode not enabled" },
        { status: 403 },
      );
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

    // Vérifier les métadonnées du build
    if (fs.existsSync(buildMetaPath)) {
      try {
        buildMeta = JSON.parse(fs.readFileSync(buildMetaPath, "utf8"));
        buildExists = true;
      } catch (error) {
        console.error("Erreur lecture build meta:", error);
      }
    }

    // Vérifier le dossier out
    if (fs.existsSync(outPath)) {
      outExists = true;
      try {
        const stats = fs.statSync(outPath);
        if (stats.isDirectory()) {
          // Compter les fichiers récursivement
          function countFiles(dir: string): number {
            let count = 0;
            const items = fs.readdirSync(dir);
            for (const item of items) {
              const itemPath = path.join(dir, item);
              const stat = fs.statSync(itemPath);
              if (stat.isFile()) {
                count++;
                outSize += stat.size;
              } else if (stat.isDirectory()) {
                count += countFiles(itemPath);
              }
            }
            return count;
          }

          fileCount = countFiles(outPath);
        }
      } catch (error) {
        console.error("Erreur analyse dossier out:", error);
      }
    }

    // Déterminer le statut global
    const isReady =
      buildExists && outExists && buildMeta?.success && fileCount > 0;

    return NextResponse.json({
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
    });
  } catch (error) {
    console.error("[CHECK-DOWNLOAD] Erreur:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Erreur lors de la vérification",
        details: error instanceof Error ? error.message : "Erreur inconnue",
      },
      { status: 500 },
    );
  }
}
