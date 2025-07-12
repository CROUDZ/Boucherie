#!/bin/bash

# Script de build statique qui n'interfère pas avec le serveur de développement
echo "🚀 Build statique sécurisé en cours..."

# Créer un répertoire temporaire pour le build
BUILD_DIR="build-temp-$(date +%s)"
echo "📁 Création du répertoire temporaire: $BUILD_DIR"

# Créer le répertoire et copier les fichiers nécessaires
mkdir -p "$BUILD_DIR"
cp -r src package.json next.config.ts next.config.static.ts tsconfig.json tailwind.config.ts postcss.config.mjs eslint.config.mjs content public scripts "$BUILD_DIR/"

# Copier le fichier env s'il existe
if [ -f ".env.local" ]; then
    cp .env.local "$BUILD_DIR/"
fi

# Aller dans le répertoire temporaire
cd "$BUILD_DIR"

# Créer les dossiers content dans public
echo "📋 Configuration du contenu..."
mkdir -p public/api/content public/content
cp content/*.json public/api/content/
cp content/*.json public/content/

# Exécuter le script de pre-build
echo "🔧 Préparation du build statique..."
if [ -f "scripts/pre-build-static.js" ]; then
    node scripts/pre-build-static.js
fi

# Lancer le build Next.js en mode statique
echo "🔨 Build Next.js en cours..."
NEXT_PUBLIC_ADMIN_MODE=false NEXT_PUBLIC_STATIC_MODE=true FORCE_STATIC_EXPORT=true NODE_ENV=production npx next build

# Vérifier que le build a réussi
if [ ! -d "out" ]; then
    echo "❌ Erreur: Le dossier 'out' n'a pas été créé"
    cd ..
    rm -rf "$BUILD_DIR"
    exit 1
fi

# Exécuter le script de post-build
echo "🧹 Post-traitement..."
if [ -f "scripts/post-build-static.js" ]; then
    node scripts/post-build-static.js
fi

# Copier le résultat vers le répertoire principal
echo "📋 Copie du build vers le répertoire principal..."
cd ..
if [ -d "out" ]; then
    rm -rf out
fi
mv "$BUILD_DIR/out" out

# Nettoyer le répertoire temporaire
echo "🧹 Nettoyage..."
rm -rf "$BUILD_DIR"

echo "✅ Build statique terminé avec succès!"
echo "📦 Taille du build: $(du -sh out | cut -f1)"
