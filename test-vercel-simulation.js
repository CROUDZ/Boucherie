#!/usr/bin/env node

/**
 * Script de test pour simuler le comportement sur Vercel
 * Ce script teste la fonction createStaticBuild directement
 */

const fs = require('fs');
const path = require('path');

// Simuler l'environnement Vercel
process.env.VERCEL = '1';
process.env.VERCEL_ENV = 'production';
process.env.NEXT_PUBLIC_ADMIN_MODE = 'true';

console.log('🧪 Test du build statique en mode Vercel...');
console.log('🔍 Variables d\'environnement simulées:');
console.log('  VERCEL:', process.env.VERCEL);
console.log('  VERCEL_ENV:', process.env.VERCEL_ENV);
console.log('  NEXT_PUBLIC_ADMIN_MODE:', process.env.NEXT_PUBLIC_ADMIN_MODE);

// Fonction pour copier récursivement un dossier (copie de build/route.ts)
async function copyDirectory(src, dest) {
  if (!fs.existsSync(src)) return;
  
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      await copyDirectory(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Fonction pour créer un build statique simplifié (copie de build/route.ts)
async function createStaticBuild(buildDir, outDir, temporaryChanges = {}) {
  console.log("📄 Création d'un build statique simplifié...");
  
  // Copier les fichiers statiques
  const publicDir = path.join(buildDir, 'public');
  if (fs.existsSync(publicDir)) {
    await copyDirectory(publicDir, outDir);
  }
  
  // Créer une page HTML de base avec le contenu JSON (incluant les changements temporaires)
  const contentDir = path.join(buildDir, 'content');
  let contentData = {};
  
  if (fs.existsSync(contentDir)) {
    const files = fs.readdirSync(contentDir).filter(f => f.endsWith('.json'));
    for (const file of files) {
      const fileContent = fs.readFileSync(path.join(contentDir, file), 'utf8');
      const key = file.replace('.json', '');
      let data = JSON.parse(fileContent);
      
      // Appliquer les changements temporaires
      if (temporaryChanges[key]) {
        console.log(`📝 Application des changements temporaires pour ${key}`);
        data = { ...data, ...temporaryChanges[key] };
      }
      
      contentData[key] = data;
    }
  }
  
  // Créer une page HTML simple
  const htmlContent = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Boucherie Artisanale - Site Statique</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
        .container { max-width: 800px; margin: 0 auto; }
        .content-section { margin: 30px 0; padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
        h1, h2 { color: #722F37; }
        .note { background: #f0f8ff; padding: 15px; border-left: 4px solid #722F37; margin: 20px 0; }
        .success { background: #d4edda; color: #155724; padding: 15px; border-radius: 5px; margin: 10px 0; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🥩 Boucherie Artisanale - Site Statique</h1>
        
        <div class="success">
            <strong>✅ Build Vercel Simulé Réussi !</strong><br>
            Ce build a été généré avec succès en simulant l'environnement Vercel.
        </div>
        
        <div class="note">
            <strong>Note:</strong> Ceci est une version statique simplifiée générée sur Vercel. 
            Le contenu ci-dessous reflète vos dernières modifications.
        </div>
        
        <div class="content-section">
            <h2>Contenu du Site</h2>
            <pre>${JSON.stringify(contentData, null, 2)}</pre>
        </div>
        
        <div class="content-section">
            <h2>Détails du Build</h2>
            <ul>
                <li><strong>Platform:</strong> Vercel (simulé)</li>
                <li><strong>Date:</strong> ${new Date().toLocaleString('fr-FR')}</li>
                <li><strong>Changements temporaires:</strong> ${Object.keys(temporaryChanges).length > 0 ? 'Oui' : 'Non'}</li>
                <li><strong>Sections modifiées:</strong> ${Object.keys(temporaryChanges).join(', ') || 'Aucune'}</li>
            </ul>
        </div>
        
        <div class="content-section">
            <h2>Instructions</h2>
            <p>Cette archive contient :</p>
            <ul>
                <li>Tous les fichiers JSON de contenu mis à jour</li>
                <li>Les images téléchargées</li>
                <li>Cette page de démonstration</li>
            </ul>
            <p>Vous pouvez utiliser ces fichiers pour reconstruire votre site avec vos modifications.</p>
        </div>
    </div>
</body>
</html>`;
  
  fs.writeFileSync(path.join(outDir, 'index.html'), htmlContent);
  
  // Créer un fichier README
  const readmeContent = `# Boucherie Artisanale - Build Statique (Vercel)

Ce build a été généré sur Vercel le ${new Date().toLocaleDateString('fr-FR')}.

## Détails du Build

- **Platform**: Vercel (simulé)
- **Date**: ${new Date().toLocaleString('fr-FR')}
- **Changements temporaires**: ${Object.keys(temporaryChanges).length > 0 ? 'Oui' : 'Non'}
- **Sections modifiées**: ${Object.keys(temporaryChanges).join(', ') || 'Aucune'}

## Contenu

- \`content/\` - Fichiers JSON avec vos modifications
- \`uploads/\` - Images téléchargées  
- \`index.html\` - Page de démonstration

## Utilisation

Vous pouvez utiliser ces fichiers pour rebuilder votre site localement avec vos modifications.

Les fichiers de contenu peuvent être copiés dans votre projet local dans le dossier \`content/\`.
`;
  
  fs.writeFileSync(path.join(outDir, 'README.md'), readmeContent);
  
  console.log("✅ Build statique simplifié créé");
}

async function testVercelBuild() {
  try {
    console.log('🚀 Démarrage du test...');
    
    const projectRoot = process.cwd();
    const buildDir = path.join("/tmp", `build-test-vercel-${Date.now()}`);
    const outDir = path.join(buildDir, 'out');
    
    console.log('📁 Création du répertoire temporaire:', buildDir);
    fs.mkdirSync(buildDir, { recursive: true });
    fs.mkdirSync(outDir, { recursive: true });
    
    // Copier les fichiers nécessaires
    const filesToCopy = [
      'content', 'public'
    ];

    for (const file of filesToCopy) {
      const srcPath = path.join(projectRoot, file);
      const destPath = path.join(buildDir, file);
      
      if (fs.existsSync(srcPath)) {
        console.log(`📋 Copie de ${file}...`);
        await copyDirectory(srcPath, destPath);
      } else {
        console.log(`⚠️ ${file} n'existe pas, ignoré`);
      }
    }

    // Test avec changements temporaires
    const temporaryChanges = {
      home: {
        hero: {
          title: "TEST VERCEL - Boucherie Artisanale Modifiée",
          subtitle: "Build généré automatiquement sur Vercel (simulé)"
        }
      },
      about: {
        title: "À propos - Version Test Vercel",
        description: "Cette version a été générée avec des changements temporaires sur Vercel"
      }
    };

    console.log('🔨 Création du build statique Vercel...');
    await createStaticBuild(buildDir, outDir, temporaryChanges);
    
    // Vérifier le résultat
    const files = fs.readdirSync(outDir);
    console.log(`✅ Build créé avec ${files.length} fichiers`);
    console.log('📁 Fichiers générés:', files);
    
    // Vérifier le contenu de index.html
    const indexPath = path.join(outDir, 'index.html');
    if (fs.existsSync(indexPath)) {
      const indexSize = fs.statSync(indexPath).size;
      console.log(`📄 Page index.html créée (${indexSize} bytes)`);
    }
    
    // Vérifier le README
    const readmePath = path.join(outDir, 'README.md');
    if (fs.existsSync(readmePath)) {
      const readmeSize = fs.statSync(readmePath).size;
      console.log(`📄 README.md créé (${readmeSize} bytes)`);
    }
    
    console.log('🎉 Test Vercel réussi !');
    console.log(`📂 Résultats disponibles dans: ${outDir}`);
    
    // Nettoyer
    console.log('🧹 Nettoyage...');
    fs.rmSync(buildDir, { recursive: true, force: true });
    
    return true;
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
    console.error('Stack:', error.stack);
    return false;
  }
}

if (require.main === module) {
  testVercelBuild().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = { testVercelBuild };
