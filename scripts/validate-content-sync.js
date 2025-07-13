#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

console.log("🔍 [VALIDATION] Validation de la synchronisation du contenu...");

const contentDir = path.join(__dirname, "..", "content");
const publicContentDir = path.join(__dirname, "..", "public", "content");
const publicApiContentDir = path.join(
  __dirname,
  "..",
  "public",
  "api",
  "content",
);

const contentFiles = [
  "home.json",
  "about.json",
  "products.json",
  "contact.json",
];

let allSynced = true;

contentFiles.forEach((file) => {
  const sourcePath = path.join(contentDir, file);
  const publicPath = path.join(publicContentDir, file);
  const apiPath = path.join(publicApiContentDir, file);

  if (!fs.existsSync(sourcePath)) {
    console.log(`⚠️  [VALIDATION] Fichier source manquant: ${file}`);
    return;
  }

  const sourceContent = fs.readFileSync(sourcePath, "utf8");

  // Vérifier public/content/
  if (!fs.existsSync(publicPath)) {
    console.log(
      `❌ [VALIDATION] Fichier manquant dans public/content/: ${file}`,
    );
    allSynced = false;
  } else {
    const publicContent = fs.readFileSync(publicPath, "utf8");
    if (sourceContent !== publicContent) {
      console.log(
        `❌ [VALIDATION] Désynchronisation détectée pour ${file} dans public/content/`,
      );
      allSynced = false;
    } else {
      console.log(`✅ [VALIDATION] ${file} synchronisé dans public/content/`);
    }
  }

  // Vérifier public/api/content/
  if (!fs.existsSync(apiPath)) {
    console.log(
      `❌ [VALIDATION] Fichier manquant dans public/api/content/: ${file}`,
    );
    allSynced = false;
  } else {
    const apiContent = fs.readFileSync(apiPath, "utf8");
    if (sourceContent !== apiContent) {
      console.log(
        `❌ [VALIDATION] Désynchronisation détectée pour ${file} dans public/api/content/`,
      );
      allSynced = false;
    } else {
      console.log(
        `✅ [VALIDATION] ${file} synchronisé dans public/api/content/`,
      );
    }
  }
});

if (allSynced) {
  console.log(
    "🎉 [VALIDATION] Tous les fichiers de contenu sont parfaitement synchronisés !",
  );
  process.exit(0);
} else {
  console.log(
    "💥 [VALIDATION] Erreur de synchronisation détectée. Veuillez relancer npm run copy-content",
  );
  process.exit(1);
}
