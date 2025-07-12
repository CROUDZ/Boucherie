#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const outDir = path.join(process.cwd(), 'out');
const apiDir = path.join(outDir, 'api');
const apiBackupDir = path.join(process.cwd(), 'api-backup-temp');
const apiRestoreDir = path.join(process.cwd(), 'src', 'app', 'api');
const pageFile = path.join(process.cwd(), 'src', 'app', 'page.tsx');
const pageBackupFile = path.join(process.cwd(), 'page-backup-temp.tsx');

console.log('🧹 Nettoyage du build statique...');

// Supprimer le dossier API du build statique car il ne doit pas être accessible
if (fs.existsSync(apiDir)) {
  fs.rmSync(apiDir, { recursive: true, force: true });
  console.log('✅ Dossier API supprimé du build statique');
}

// Restaurer les routes API pour le développement
if (fs.existsSync(apiBackupDir)) {
  if (fs.existsSync(apiRestoreDir)) {
    fs.rmSync(apiRestoreDir, { recursive: true, force: true });
  }
  fs.renameSync(apiBackupDir, apiRestoreDir);
  console.log('✅ Routes API restaurées');
}

// Restaurer le fichier page.tsx original
if (fs.existsSync(pageBackupFile)) {
  fs.copyFileSync(pageBackupFile, pageFile);
  fs.rmSync(pageBackupFile, { force: true });
  console.log('✅ Page principale restaurée');
}

// Créer un fichier _redirects pour Netlify (optionnel)
const redirectsContent = `
# Désactiver l'accès aux routes API en production statique
/api/* /404.html 404
`;

fs.writeFileSync(path.join(outDir, '_redirects'), redirectsContent.trim());
console.log('✅ Fichier _redirects créé pour bloquer l\'API');

// Vérifier que les fichiers essentiels sont présents
const essentialFiles = ['index.html', '_next'];
const missingFiles = essentialFiles.filter(file => !fs.existsSync(path.join(outDir, file)));

if (missingFiles.length > 0) {
  console.error('❌ Fichiers manquants dans le build:', missingFiles);
  process.exit(1);
}

console.log('✅ Build statique nettoyé avec succès');
console.log(`📦 Taille du build: ${getDirSize(outDir)}MB`);

function getDirSize(dirPath) {
  let size = 0;
  
  function calculateSize(filePath) {
    const stats = fs.statSync(filePath);
    if (stats.isDirectory()) {
      const files = fs.readdirSync(filePath);
      files.forEach(file => calculateSize(path.join(filePath, file)));
    } else {
      size += stats.size;
    }
  }
  
  if (fs.existsSync(dirPath)) {
    calculateSize(dirPath);
  }
  
  return (size / 1024 / 1024).toFixed(2);
}
