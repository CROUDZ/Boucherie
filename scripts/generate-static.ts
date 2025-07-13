#!/usr/bin/env node

import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import archiver from "archiver";

const projectRoot = process.cwd();
const outDir = path.join(projectRoot, "out");
const nextDir = path.join(projectRoot, ".next");
const downloadsDir = path.join(projectRoot, "public", "downloads");
const zipPath = path.join(downloadsDir, "site.zip");

async function generateStaticBuild() {
  console.log("🚀 Démarrage de la génération du build statique...");

  try {
    // 1. Nettoyer les répertoires existants
    console.log("🧹 Nettoyage des répertoires...");
    if (fs.existsSync(nextDir)) {
      fs.rmSync(nextDir, { recursive: true, force: true });
      console.log("   ✅ Dossier .next supprimé");
    }
    if (fs.existsSync(outDir)) {
      fs.rmSync(outDir, { recursive: true, force: true });
      console.log("   ✅ Dossier out supprimé");
    }

    // 2. Créer le dossier downloads s'il n'existe pas
    if (!fs.existsSync(downloadsDir)) {
      fs.mkdirSync(downloadsDir, { recursive: true });
      console.log("   ✅ Dossier downloads créé");
    }

    // 3. Copier le contenu
    console.log("📋 Copie du contenu...");
    execSync("npm run copy-content", { stdio: "inherit" });

    // 4. Lancer le build statique
    console.log("🏗️ Build en cours...");
    const buildEnv = {
      ...process.env,
      NEXT_PUBLIC_ADMIN_MODE: "false",
      NEXT_PUBLIC_STATIC_MODE: "true",
      FORCE_STATIC_EXPORT: "true",
    };

    execSync("next build", {
      stdio: "inherit",
      env: buildEnv,
    });
    console.log("   ✅ Build terminé");

    // 5. Vérifier que le dossier out existe
    if (!fs.existsSync(outDir)) {
      throw new Error("Le dossier out n'a pas été généré par le build");
    }

    // 6. Créer le zip
    console.log("📦 Création du fichier ZIP...");
    await createZip(outDir, zipPath);
    console.log("   ✅ Archive créée:", zipPath);

    console.log("");
    console.log("🎉 Build statique généré avec succès !");
    console.log(`📁 Archive disponible: ${zipPath}`);
    console.log("💡 Vous pouvez maintenant télécharger le site depuis l'admin");
  } catch (error) {
    console.error("❌ Erreur lors de la génération:", error);
    process.exit(1);
  }
}

function createZip(sourceDir: string, outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    // Supprimer l'ancien zip s'il existe
    if (fs.existsSync(outputPath)) {
      fs.unlinkSync(outputPath);
    }

    const output = fs.createWriteStream(outputPath);
    const archive = archiver("zip", {
      zlib: { level: 9 }, // Compression maximale
    });

    output.on("close", () => {
      const sizeInMB = (archive.pointer() / 1024 / 1024).toFixed(2);
      console.log(`   📊 Taille de l'archive: ${sizeInMB} MB`);
      resolve();
    });

    archive.on("error", (err) => {
      reject(err);
    });

    archive.pipe(output);
    archive.directory(sourceDir, false);
    archive.finalize();
  });
}

// Exécuter le script si appelé directement
if (require.main === module) {
  generateStaticBuild().catch(console.error);
}

export { generateStaticBuild };
