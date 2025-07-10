#!/bin/bash

# Script de déploiement Netlify avec vérifications
set -e

echo "🚀 Déploiement Netlify - Boucherie Artisanale"
echo "============================================="

# Vérification des prérequis
if ! command -v netlify &> /dev/null; then
    echo "❌ Netlify CLI non trouvé. Installation avec npm..."
    npm install -g netlify-cli
fi

# Build du projet
echo "🔨 Build du projet..."
npm run build

# Vérification des fichiers critiques
echo "✅ Vérification des assets critiques..."
required_files=(
    "out/index.html"
    "out/manifest.webmanifest"
    "out/_next/static/css/551d35c280e59d2b.css"
    "out/_next/static/chunks/main-app-13c5075b5cd4ca0e.js"
)

for file in "${required_files[@]}"; do
    if [ ! -f "$file" ]; then
        echo "❌ Fichier manquant: $file"
        exit 1
    else
        echo "✅ $file"
    fi
done

# Vérification de la configuration Netlify
echo "📋 Vérification de la configuration..."
if [ ! -f "netlify.toml" ]; then
    echo "❌ netlify.toml manquant"
    exit 1
fi

if [ ! -f "public/_redirects" ]; then
    echo "❌ public/_redirects manquant"
    exit 1
fi

# Déploiement
echo "🚀 Déploiement sur Netlify..."
netlify deploy --prod --dir=out --message="Fix: correction redirections assets et manifest"

echo "✅ Déploiement terminé !"
echo "🌐 Site disponible sur: https://nifty-brioche-ce3d1c.netlify.app"

# Test post-déploiement
echo "🧪 Test post-déploiement..."
sleep 5

# Test des assets
echo "🔍 Test des assets..."
curl -I https://nifty-brioche-ce3d1c.netlify.app/_next/static/chunks/main-app-13c5075b5cd4ca0e.js | grep -E "Content-Type|HTTP"
curl -I https://nifty-brioche-ce3d1c.netlify.app/manifest.webmanifest | grep -E "Content-Type|HTTP"

echo "✅ Tests terminés. Vérifiez le site dans le navigateur !"
