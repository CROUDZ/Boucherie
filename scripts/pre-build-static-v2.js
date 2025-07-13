#!/usr/bin/env node

/**
 * 🧹 Script de nettoyage pre-build statique v2.0
 *
 * Supprime temporairement toutes les routes API pour permettre l'export statique
 * Sauvegarde les routes pour restauration post-build
 * Vérifie la synchronisation du contenu
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const apiDir = path.join(process.cwd(), "src", "app", "api");
const apiBackupDir = path.join(process.cwd(), "api-backup-temp");

console.log("🧹 Préparation du build statique v2.0...");

// ÉTAPE 1: Vérifier que le contenu est synchronisé
console.log("🔍 Vérification de la synchronisation du contenu...");
try {
  execSync("node scripts/validate-content-sync.js", { stdio: "inherit" });
} catch (error) {
  console.log("⚠️  Contenu non synchronisé, re-copie en cours...");
  execSync("npm run copy-content", { stdio: "inherit" });
}

// ÉTAPE 2: Sauvegarder et supprimer toutes les routes API
if (fs.existsSync(apiDir)) {
  console.log("📦 Sauvegarde des routes API...");

  // Supprimer l'ancienne sauvegarde si elle existe
  if (fs.existsSync(apiBackupDir)) {
    fs.rmSync(apiBackupDir, { recursive: true, force: true });
  }

  // Déplacer le dossier API complet
  fs.renameSync(apiDir, apiBackupDir);
  console.log("✅ Routes API sauvegardées temporairement");
} else {
  console.log("ℹ️  Aucun dossier API trouvé");
}

console.log("✨ Préparation terminée - Build statique prêt");
