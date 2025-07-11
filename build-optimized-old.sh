#!/bin/bash

# Script de build optimisé - Version stable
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

# Backup original .env.local if it exists
if [ -f ".env.local" ]; then
    echo "💾 Sauvegarde de .env.local existant..."
    cp .env.local "/tmp/env-backup-$BUILD_ID"
fi

# Create production .env.local
echo "🔧 Configuration des variables d'environnement de production..."
cat > .env.local << EOF
# Production build configuration
NODE_ENV=production
NEXT_PUBLIC_ADMIN_MODE=false
FORCE_STATIC_EXPORT=true
EOF

# Temporarily backup API routes for static build
if [ -d "src/app/api" ]; then
    echo "💾 Sauvegarde temporaire des routes API..."
    cp -r src/app/api "/tmp/api-backup-$BUILD_ID"
    rm -rf src/app/api
fi

# Run the build (without touching .next to avoid breaking dev server)
echo "🔧 Build de production en cours..."
npx next build

# Restore API routes immediately
if [ -d "/tmp/api-backup-$BUILD_ID" ]; then
    echo "🔄 Restauration des routes API..."
    mv "/tmp/api-backup-$BUILD_ID" src/app/api
fi

# Check if build was successful
if [ -d "out" ]; then
    echo "✅ Build terminé avec succès!"
    echo "� Taille du build: $(du -sh out | cut -f1)"
    echo "📦 Le téléchargement sera disponible via /api/downloads"
else
    echo "❌ Échec du build - le dossier 'out' n'a pas été créé"
    exit 1
fi

echo "✅ Build terminé avec succès!"
echo "📦 Les fichiers sont disponibles dans le dossier 'out'"

# Restore API routes immediately
if [ -d "/tmp/api-backup-$BUILD_ID" ]; then
    echo "🔄 Restauration des routes API..."
    mv "/tmp/api-backup-$BUILD_ID" src/app/api
fi

# Check if build was successful
if [ -d "out" ]; then
    echo "✅ Build terminé avec succès!"
    echo "📊 Taille du build: $(du -sh out | cut -f1)"
    echo "📦 Le téléchargement sera disponible via /api/downloads"
else
    echo "❌ Échec du build - le dossier 'out' n'a pas été créé"
    exit 1
fi

echo "✅ Build terminé avec succès!"
echo "📦 Les fichiers sont disponibles dans le dossier 'out'"
