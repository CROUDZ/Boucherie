import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import archiver from "archiver";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const projectRoot = process.cwd();
    const outDir = path.join(projectRoot, "out");

    // Vérifier que le dossier de build existe
    if (!fs.existsSync(outDir)) {
      return NextResponse.json(
        { 
          success: false, 
          message: "Aucun build trouvé. Veuillez d'abord lancer un build." 
        },
        { status: 404 }
      );
    }

    console.log("📦 Création de l'archive...");

    // Créer un nom de fichier unique avec timestamp
    const timestamp = new Date().toISOString().slice(0, 16).replace(/[:-]/g, "");
    const filename = `boucherie-build-${timestamp}.zip`;

    // Créer un stream pour l'archive
    const archive = archiver("zip", {
      zlib: { level: 9 } // Compression maximale
    });

    // Collecter les données de l'archive
    const chunks: Buffer[] = [];
    
    archive.on("data", (chunk) => {
      chunks.push(chunk);
    });

    archive.on("error", (err) => {
      throw err;
    });

    // Ajouter tous les fichiers du dossier out à l'archive
    archive.directory(outDir, false);

    // Finaliser l'archive
    await archive.finalize();

    // Attendre que l'archive soit complète
    await new Promise((resolve) => {
      archive.on("end", resolve);
    });

    // Créer le buffer final
    const buffer = Buffer.concat(chunks);

    console.log(`✅ Archive créée: ${filename} (${(buffer.length / 1024 / 1024).toFixed(2)} MB)`);

    // Retourner le fichier
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": buffer.length.toString(),
      },
    });

  } catch (error) {
    console.error("❌ Erreur lors de la création de l'archive:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erreur lors de la création de l'archive",
        details: error instanceof Error ? error.message : "Erreur inconnue",
      },
      { status: 500 }
    );
  }
}
