import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import archiver from "archiver";

export const dynamic = "force-dynamic";

const execAsync = promisify(exec);

// Fonction pour créer un ZIP
function createZip(sourceDir: string, outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(outputPath);
    const archive = archiver('zip', {
      zlib: { level: 9 }
    });

    output.on('close', () => {
      console.log(`📦 Archive créée: ${archive.pointer()} bytes`);
      resolve();
    });

    archive.on('error', (err) => {
      reject(err);
    });

    archive.pipe(output);
    archive.directory(sourceDir, false);
    archive.finalize();
  });
}

export async function POST(request: NextRequest) {
  try {
    console.log("🚀 API DOWNLOAD-BUILD - Version Simple");
    console.log("📅 TIMESTAMP:", new Date().toISOString());
    
    // Vérifier que nous sommes en mode admin
    const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
    if (!isAdminMode) {
      return NextResponse.json(
        { success: false, message: "Mode admin requis" },
        { status: 401 }
      );
    }

    const projectRoot = process.cwd();
    const zipPath = path.join("/tmp", `site-statique-${Date.now()}.zip`);
    
    try {
      // Vérifier si le dossier out existe déjà
      const outDir = path.join(projectRoot, "out");
      
      if (!fs.existsSync(outDir)) {
        // Si pas de build existant, faire un build complet
        console.log("🔨 Pas de build existant, création...");
        const { stdout, stderr } = await execAsync("npm run build:static", {
          cwd: projectRoot,
          timeout: 300000, // 5 minutes
        });

        if (stderr && !stderr.includes("warn") && !stderr.includes("info")) {
          console.error("Erreur build:", stderr);
          throw new Error(`Build failed: ${stderr}`);
        }
        
        console.log("✅ Build terminé");
      } else {
        console.log("✅ Build existant trouvé");
      }

      // Vérifier que le dossier out existe maintenant
      if (!fs.existsSync(outDir)) {
        throw new Error("Le dossier de build n'a pas été créé");
      }

      // Créer le ZIP du dossier out/
      console.log("📦 Création de l'archive du build...");
      await createZip(outDir, zipPath);

      // Lire le fichier ZIP
      const zipBuffer = fs.readFileSync(zipPath);

      // Nettoyer les fichiers temporaires
      console.log("🧹 Nettoyage...");
      fs.rmSync(zipPath, { force: true });

      console.log("✅ Téléchargement prêt");

      // Retourner le fichier ZIP
      return new NextResponse(zipBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'application/zip',
          'Content-Disposition': `attachment; filename="site-statique-${new Date().toISOString().split('T')[0]}.zip"`,
          'Content-Length': zipBuffer.length.toString(),
        },
      });

    } catch (buildError) {
      // Nettoyer en cas d'erreur
      if (fs.existsSync(zipPath)) {
        fs.rmSync(zipPath, { force: true });
      }
      throw buildError;
    }

  } catch (error) {
    console.error("❌ Erreur lors du téléchargement:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erreur lors du build statique",
        details: error instanceof Error ? error.message : "Erreur inconnue",
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}
