#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

function verifyProductionBuild() {
  const outDir = './out';
  
  if (!fs.existsSync(outDir)) {
    console.log('❌ Répertoire de build introuvable');
    return false;
  }
  
  console.log('🔍 Vérification du build de production...\n');
  
  // Vérifier le fichier principal
  const indexPath = path.join(outDir, 'index.html');
  if (fs.existsSync(indexPath)) {
    const content = fs.readFileSync(indexPath, 'utf8');
    
    // Vérifications négatives (ne devrait pas contenir)
    const problematicPatterns = [
      { pattern: /contenteditable/gi, description: 'Attributs contenteditable' },
      { pattern: /data-editable/gi, description: 'Attributs data-editable' },
      { pattern: /AdminWrapper/gi, description: 'Composant AdminWrapper' },
      { pattern: /EditableField/gi, description: 'Composant EditableField' },
      { pattern: /EditableImage/gi, description: 'Composant EditableImage' }
    ];
    
    let hasIssues = false;
    
    for (const { pattern, description } of problematicPatterns) {
      const matches = content.match(pattern);
      if (matches) {
        console.log(`❌ ${description}: ${matches.length} occurrence(s) trouvée(s)`);
        hasIssues = true;
      } else {
        console.log(`✅ ${description}: aucune occurrence`);
      }
    }
    
    // Vérifications positives (devrait contenir)
    const requiredPatterns = [
      { pattern: /Boucherie Artisanale/gi, description: 'Nom de la boucherie' },
      { pattern: /côte de bœuf|agneau de lait|volailles/gi, description: 'Produits' },
      { pattern: /<meta.*description/gi, description: 'Meta description' }
    ];
    
    for (const { pattern, description } of requiredPatterns) {
      const matches = content.match(pattern);
      if (matches) {
        console.log(`✅ ${description}: ${matches.length} occurrence(s)`);
      } else {
        console.log(`⚠️  ${description}: aucune occurrence trouvée`);
      }
    }
    
    // Vérifier la taille du build
    const stats = fs.statSync(indexPath);
    console.log(`\n📊 Taille du fichier index.html: ${(stats.size / 1024).toFixed(1)} KB`);
    
    if (!hasIssues) {
      console.log('\n🎉 Build de production validé - aucune fonctionnalité d\'édition détectée');
      return true;
    } else {
      console.log('\n⚠️  Build de production contient encore des éléments d\'édition');
      return false;
    }
    
  } else {
    console.log('❌ Fichier index.html introuvable');
    return false;
  }
}

if (require.main === module) {
  const isValid = verifyProductionBuild();
  process.exit(isValid ? 0 : 1);
}

module.exports = verifyProductionBuild;
