#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const adminDirs = [
  'src/app/admin',
  'public/admin'
];

const backupDir = '.admin-backup';

function backupAdmin() {
  console.log('🔄 Sauvegarde des fichiers admin...');
  
  // Créer le dossier de backup
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  adminDirs.forEach(dir => {
    if (fs.existsSync(dir)) {
      const backupPath = path.join(backupDir, dir);
      console.log(`📁 Sauvegarde: ${dir} → ${backupPath}`);
      
      // Créer le dossier de destination
      fs.mkdirSync(path.dirname(backupPath), { recursive: true });
      
      // Copier récursivement
      copyRecursive(dir, backupPath);
    }
  });
  
  console.log('✅ Sauvegarde terminée');
}

function removeAdmin() {
  console.log('🗑️  Suppression des fichiers admin...');
  
  adminDirs.forEach(dir => {
    if (fs.existsSync(dir)) {
      console.log(`❌ Suppression: ${dir}`);
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
  
  console.log('✅ Fichiers admin supprimés');
}

function restoreAdmin() {
  console.log('🔄 Restauration des fichiers admin...');
  
  if (!fs.existsSync(backupDir)) {
    console.log('❌ Aucune sauvegarde trouvée');
    return;
  }
  
  adminDirs.forEach(dir => {
    const backupPath = path.join(backupDir, dir);
    if (fs.existsSync(backupPath)) {
      console.log(`📁 Restauration: ${backupPath} → ${dir}`);
      
      // Créer le dossier de destination
      fs.mkdirSync(path.dirname(dir), { recursive: true });
      
      // Copier récursivement
      copyRecursive(backupPath, dir);
    }
  });
  
  // Nettoyer la sauvegarde
  fs.rmSync(backupDir, { recursive: true, force: true });
  
  console.log('✅ Restauration terminée');
}

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  
  if (stat.isDirectory()) {
    // Créer le dossier de destination
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    
    // Copier tous les fichiers du dossier
    const files = fs.readdirSync(src);
    files.forEach(file => {
      copyRecursive(
        path.join(src, file),
        path.join(dest, file)
      );
    });
  } else {
    // Copier le fichier
    fs.copyFileSync(src, dest);
  }
}

// Exécution selon l'argument
const action = process.argv[2];

switch (action) {
  case 'backup':
    backupAdmin();
    break;
  case 'remove':
    removeAdmin();
    break;
  case 'restore':
    restoreAdmin();
    break;
  default:
    console.log('Usage: node scripts/admin-manager.js [backup|remove|restore]');
    process.exit(1);
}
