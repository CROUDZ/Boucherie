#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

console.log("[BUILD SYNC] 📋 Copie du contenu JSON...");

// Créer les répertoires de destination
const dirs = ["public/api/content", "public/content"];
dirs.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Lister tous les fichiers JSON dans le dossier content
const contentDir = "content";
if (!fs.existsSync(contentDir)) {
  console.error("[BUILD SYNC] ❌ Le dossier content/ n'existe pas");
  process.exit(1);
}

const jsonFiles = fs
  .readdirSync(contentDir)
  .filter((file) => file.endsWith(".json"));

if (jsonFiles.length === 0) {
  console.log("[BUILD SYNC] ⚠️ Aucun fichier JSON trouvé dans content/");
  process.exit(0);
}

// Copier chaque fichier JSON vers les deux destinations
jsonFiles.forEach((file) => {
  const sourcePath = path.join(contentDir, file);
  const destinations = [
    path.join("public/api/content", file),
    path.join("public/content", file),
  ];

  destinations.forEach((destPath) => {
    fs.copyFileSync(sourcePath, destPath);
  });

  console.log(`[BUILD SYNC] ✅ ${file} copié`);
});

console.log(
  `[BUILD SYNC] ✅ Contenu copié avec succès (${jsonFiles.length} fichiers): ${jsonFiles.join(", ")}`,
);
