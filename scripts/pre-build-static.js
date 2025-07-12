#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const apiDir = path.join(process.cwd(), 'src', 'app', 'api');
const apiBackupDir = path.join(process.cwd(), 'api-backup-temp');

console.log('🚀 Préparation du build statique...');

// Sauvegarder le dossier API en dehors de src/app
if (fs.existsSync(apiDir)) {
  if (fs.existsSync(apiBackupDir)) {
    fs.rmSync(apiBackupDir, { recursive: true, force: true });
  }
  fs.renameSync(apiDir, apiBackupDir);
  console.log('✅ Routes API sauvegardées temporairement');
} else {
  console.log('ℹ️  Aucun dossier API trouvé');
}

console.log('✅ Préparation terminée');
