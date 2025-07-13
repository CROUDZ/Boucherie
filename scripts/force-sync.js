#!/usr/bin/env node

/**
 * 🔄 Script de resynchronisation forcée
 *
 * Force la resynchronisation de tous les fichiers de contenu
 * Utilise ce script si tu constates une désynchronisation
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

console.log("🔄 [FORCE SYNC] Resynchronisation forcée du contenu...");

// 1. Nettoyer les dossiers de destination
const publicContentDir = path.join(__dirname, "..", "public", "content");
const publicApiContentDir = path.join(
  __dirname,
  "..",
  "public",
  "api",
  "content",
);

console.log("🧹 [FORCE SYNC] Nettoyage des dossiers de destination...");

if (fs.existsSync(publicContentDir)) {
  fs.rmSync(publicContentDir, { recursive: true, force: true });
}

if (fs.existsSync(publicApiContentDir)) {
  fs.rmSync(publicApiContentDir, { recursive: true, force: true });
}

// 2. Recréer les dossiers
fs.mkdirSync(publicContentDir, { recursive: true });
fs.mkdirSync(publicApiContentDir, { recursive: true });

console.log("📁 [FORCE SYNC] Dossiers recréés");

// 3. Copier tous les fichiers JSON
const contentDir = path.join(__dirname, "..", "content");
const files = fs
  .readdirSync(contentDir)
  .filter((file) => file.endsWith(".json"));

console.log(`📋 [FORCE SYNC] Copie de ${files.length} fichiers JSON...`);

files.forEach((file) => {
  const sourcePath = path.join(contentDir, file);
  const destPath1 = path.join(publicContentDir, file);
  const destPath2 = path.join(publicApiContentDir, file);

  fs.copyFileSync(sourcePath, destPath1);
  fs.copyFileSync(sourcePath, destPath2);

  console.log(`✅ [FORCE SYNC] ${file} copié`);
});

// 4. Valider la synchronisation
console.log("🔍 [FORCE SYNC] Validation de la synchronisation...");
execSync("node scripts/validate-content-sync.js", { stdio: "inherit" });

console.log("🎉 [FORCE SYNC] Resynchronisation forcée terminée avec succès !");
