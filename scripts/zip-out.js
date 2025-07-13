#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const archiver = require("archiver");

const projectRoot = process.cwd();
const outDir = path.join(projectRoot, "out");
const downloadsDir = path.join(projectRoot, "public", "downloads");
const zipPath = path.join(downloadsDir, "site.zip");

function createZip() {
  return new Promise((resolve, reject) => {
    // Vérifier que le dossier out existe
    if (!fs.existsSync(outDir)) {
      console.error(
        "❌ Le dossier out n'existe pas. Veuillez d'abord exécuter le build.",
      );
      process.exit(1);
    }

    // Créer le dossier downloads s'il n'existe pas
    if (!fs.existsSync(downloadsDir)) {
      fs.mkdirSync(downloadsDir, { recursive: true });
    }

    // Supprimer l'ancien zip s'il existe
    if (fs.existsSync(zipPath)) {
      fs.unlinkSync(zipPath);
    }

    console.log("📦 Création de l'archive...");

    const output = fs.createWriteStream(zipPath);
    const archive = archiver("zip", {
      zlib: { level: 9 }, // Compression maximale
    });

    output.on("close", () => {
      const sizeInMB = (archive.pointer() / 1024 / 1024).toFixed(2);
      console.log(`✅ Archive créée: ${zipPath}`);
      console.log(`📊 Taille: ${sizeInMB} MB`);
      resolve();
    });

    archive.on("error", (err) => {
      reject(err);
    });

    archive.pipe(output);
    archive.directory(outDir, false);
    archive.finalize();
  });
}

createZip().catch(console.error);
