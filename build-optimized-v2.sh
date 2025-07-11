#!/bin/bash

# Script de build optimisé pour la boucherie - Version isolée
echo "🚀 Début du build optimisé (version isolée)..."

# Get project root and create build timestamp
PROJECT_ROOT=$(pwd)
BUILD_ID=$(date +%s)
echo "📁 Répertoire du projet: $PROJECT_ROOT"

# Create isolated build directory
ISOLATED_BUILD_DIR="/tmp/boucherie-isolated-build-$BUILD_ID"
echo "📁 Création d'un environnement de build complètement isolé..."
mkdir -p "$ISOLATED_BUILD_DIR"

# Copy ALL project files to isolated directory
echo "📋 Copie complète du projet vers l'environnement isolé..."
find . -type f \( \
    -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" -o \
    -name "*.json" -o -name "*.md" -o -name "*.css" -o -name "*.scss" -o \
    -name "*.webp" -o -name "*.jpg" -o -name "*.png" -o -name "*.svg" -o \
    -name "*.woff2" -o -name "*.ico" -o -name "*.txt" -o -name "*.toml" \
\) \
    -not -path "./.next/*" \
    -not -path "./out/*" \
    -not -path "./node_modules/*" \
    -not -path "./.git/*" \
    -not -path "./tmp/*" \
    | while read file; do
        mkdir -p "$ISOLATED_BUILD_DIR/$(dirname "$file")"
        cp "$file" "$ISOLATED_BUILD_DIR/$file"
    done

# Copy package.json and other config files specifically
for config_file in package.json package-lock.json next.config.ts tailwind.config.ts postcss.config.mjs tsconfig.json eslint.config.mjs; do
    if [ -f "$config_file" ]; then
        cp "$config_file" "$ISOLATED_BUILD_DIR/"
    fi
done

# Change to isolated directory
cd "$ISOLATED_BUILD_DIR"

# Install dependencies
echo "📦 Installation des dépendances dans l'environnement isolé..."
npm ci --prefer-offline --no-audit --silent

# Copy content files
echo "📁 Copie du contenu..."
mkdir -p public/api/content public/content
cp content/*.json public/api/content/ 2>/dev/null || echo "⚠️  Aucun fichier JSON trouvé dans content/"
cp content/*.json public/content/ 2>/dev/null || echo "⚠️  Aucun fichier JSON trouvé dans content/"

# Remove API routes for static build (in isolated environment only)
if [ -d "src/app/api" ]; then
    echo "💾 Suppression des routes API pour le build statique (environnement isolé)..."
    rm -rf src/app/api
fi

# Run the build in isolated environment
echo "🔧 Build de production en cours dans l'environnement isolé..."
FORCE_STATIC_EXPORT=true NODE_ENV=production npx next build 2>&1

# Check if build was successful
if [ -d "out" ]; then
    echo "✅ Build terminé avec succès!"
    
    # Copy the build output back to the main project
    echo "📤 Copie du build vers le projet principal..."
    rm -rf "$PROJECT_ROOT/out"
    cp -r out "$PROJECT_ROOT/"
    
    # Create a ZIP file for download
    echo "📦 Création de l'archive ZIP..."
    cd "$PROJECT_ROOT/out"
    zip -q -r "../boucherie-production-$BUILD_ID.zip" .
    cd "$PROJECT_ROOT"
    
    # Create a symlink to the latest build
    rm -f boucherie-production-latest.zip
    ln -sf "boucherie-production-$BUILD_ID.zip" "boucherie-production-latest.zip"
    
    if [ -f "boucherie-production-$BUILD_ID.zip" ]; then
        echo "📊 Taille du build: $(du -sh out | cut -f1)"
        echo "📥 Archive ZIP créée: boucherie-production-$BUILD_ID.zip ($(du -sh boucherie-production-$BUILD_ID.zip | cut -f1))"
    else
        echo "⚠️  Erreur lors de la création du ZIP"
    fi
else
    echo "❌ Échec du build - le dossier 'out' n'a pas été créé"
    cd "$PROJECT_ROOT"
    rm -rf "$ISOLATED_BUILD_DIR"
    exit 1
fi

# Cleanup isolated build directory
echo "🧹 Nettoyage de l'environnement isolé..."
cd "$PROJECT_ROOT"
rm -rf "$ISOLATED_BUILD_DIR"

echo "✅ Build terminé avec succès!"
echo "📦 Les fichiers sont disponibles dans le dossier 'out'"
