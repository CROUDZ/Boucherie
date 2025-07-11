#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

function cleanupOldArchives() {
  const projectRoot = process.cwd();
  
  // Nettoyer les fichiers de test
  const testFiles = [
    'test-download.tar.gz',
    'test-download2.tar.gz', 
    'test-new-api.tar.gz',
    'test-simple-api.tar.gz',
    'test-current.tar.gz',
    'browser-test.tar.gz',
    'final-working-download.tar.gz',
    'final-test.tar.gz',
    'workflow-test.tar.gz',
    'manual-test.tar.gz',
    'test-corrupted.tar.gz',
    'headers.txt',
    'headers2.txt',
    'headers-download.txt'
  ];
  
  let cleaned = 0;
  
  testFiles.forEach(file => {
    const filePath = path.join(projectRoot, file);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
        console.log(`🗑️  Supprimé: ${file}`);
        cleaned++;
      } catch (error) {
        console.warn(`⚠️  Impossible de supprimer ${file}: ${error.message}`);
      }
    }
  });
  
  // Garder seulement l'archive de production la plus récente
  const files = fs.readdirSync(projectRoot);
  const productionArchives = files.filter(file => 
    file.startsWith('boucherie-production-') && file.endsWith('.tar.gz')
  ).sort().reverse(); // Trier par nom (donc par date) en ordre décroissant
  
  // Supprimer toutes sauf la plus récente
  if (productionArchives.length > 1) {
    for (let i = 1; i < productionArchives.length; i++) {
      const oldArchive = path.join(projectRoot, productionArchives[i]);
      try {
        fs.unlinkSync(oldArchive);
        console.log(`🗑️  Supprimé ancienne archive: ${productionArchives[i]}`);
        cleaned++;
      } catch (error) {
        console.warn(`⚠️  Impossible de supprimer ${productionArchives[i]}: ${error.message}`);
      }
    }
  }
  
  if (cleaned === 0) {
    console.log("✅ Aucun fichier à nettoyer");
  } else {
    console.log(`✅ Nettoyage terminé: ${cleaned} fichier(s) supprimé(s)`);
  }
}

if (require.main === module) {
  cleanupOldArchives();
}

module.exports = cleanupOldArchives;
