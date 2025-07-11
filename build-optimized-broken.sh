#!/bin/bash

# Script de build optimisé pour la boucherie
echo "🚀 Début du build optimisé..."

# Get project root and create build timestamp
PROJECT_ROOT=$(pwd)
BUILD_ID=$(date +%s)
echo "📁 Répertoire du projet: $PROJECT_ROOT"

# Remove existing out directory
echo "🧹 Suppression du build précédent..."
rm -rf out

# Copy content files
echo "📁 Copie du contenu..."
mkdir -p public/api/content public/content
cp content/*.json public/api/content/ 2>/dev/null || echo "⚠️  Aucun fichier JSON trouvé dans content/"
cp content/*.json public/content/ 2>/dev/null || echo "⚠️  Aucun fichier JSON trouvé dans content/"

# Temporarily backup and remove API routes for static build
if [ -d "src/app/api" ]; then
    echo "💾 Sauvegarde temporaire des routes API pour le build statique..."
    cp -r src/app/api "/tmp/api-backup-$BUILD_ID"
    rm -rf src/app/api
fi

# Run the build
echo "🔧 Build de production en cours..."
FORCE_STATIC_EXPORT=true NODE_ENV=production npx next build

# Restore API routes
if [ -d "/tmp/api-backup-$BUILD_ID" ]; then
    echo "🔄 Restauration des routes API..."
    mv "/tmp/api-backup-$BUILD_ID" src/app/api
fi

# Check if build was successful
if [ -d "out" ]; then
    echo "✅ Build terminé avec succès!"
    
    # Create a ZIP file for download
    echo "📦 Création de l'archive ZIP..."
    cd out
    zip -r "../boucherie-production-$BUILD_ID.zip" . > /dev/null 2>&1
    cd ..
    
    # Create a symlink to the latest build
    rm -f boucherie-production-latest.zip
    ln -s "boucherie-production-$BUILD_ID.zip" "boucherie-production-latest.zip"
    
    echo "📊 Taille du build: $(du -sh out | cut -f1)"
    echo "📥 Archive ZIP créée: boucherie-production-$BUILD_ID.zip ($(du -sh boucherie-production-$BUILD_ID.zip | cut -f1))"
else
    echo "❌ Échec du build - le dossier 'out' n'a pas été créé"
    exit 1
fi

echo "✅ Build terminé avec succès!"
echo "📦 Les fichiers sont disponibles dans le dossier 'out'"
