#!/usr/bin/env node

/**
 * 🔄 Script de restauration post-build statique v2.0
 *
 * Restaure les routes API après le build statique
 * Nettoie les fichiers de build inutiles
 */

const fs = require("fs");
const path = require("path");

const outDir = path.join(process.cwd(), "out");
const apiOutDir = path.join(outDir, "api");
const apiBackupDir = path.join(process.cwd(), "api-backup-temp");
const apiRestoreDir = path.join(process.cwd(), "src", "app", "api");

console.log("🔄 Post-traitement du build statique v2.0...");

// Supprimer le dossier API du build statique (ne doit pas être accessible)
if (fs.existsSync(apiOutDir)) {
  fs.rmSync(apiOutDir, { recursive: true, force: true });
  console.log("✅ Dossier API supprimé du build statique");
}

// Restaurer les routes API pour le développement
if (fs.existsSync(apiBackupDir)) {
  console.log("🔄 Restauration des routes API...");

  // Supprimer le dossier API actuel s'il existe
  if (fs.existsSync(apiRestoreDir)) {
    fs.rmSync(apiRestoreDir, { recursive: true, force: true });
  }

  // Restaurer depuis la sauvegarde
  fs.renameSync(apiBackupDir, apiRestoreDir);
  console.log("✅ Routes API restaurées");
} else {
  console.log("ℹ️  Aucune sauvegarde API à restaurer");
}

// Nettoyer les répertoires temporaires
if (fs.existsSync(apiBackupDir)) {
  fs.rmSync(apiBackupDir, { recursive: true, force: true });
}

console.log("✨ Post-traitement terminé - Build statique optimisé");
