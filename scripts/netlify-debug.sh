#!/bin/bash

# Script de débogage et déploiement Netlify
echo "🔍 Vérification de la configuration Netlify..."

# Vérifier que tous les fichiers nécessaires existent
if [[ ! -f "netlify.toml" ]]; then
    echo "❌ netlify.toml manquant"
    exit 1
fi

if [[ ! -f "public/_redirects" ]]; then
    echo "❌ public/_redirects manquant"
    exit 1
fi

if [[ ! -f "src/app/page.tsx" ]]; then
    echo "❌ src/app/page.tsx manquant"
    exit 1
fi

echo "✅ Tous les fichiers de configuration sont présents"

# Test du build
echo "🔨 Test du build..."
npm run build

if [[ $? -eq 0 ]]; then
    echo "✅ Build réussi"
else
    echo "❌ Échec du build"
    exit 1
fi

# Vérifier les routes générées
echo "📊 Routes générées :"
find .next -name "*.html" -type f | head -10

echo "🚀 Configuration prête pour Netlify !"
echo ""
echo "📋 Instructions de déploiement :"
echo "1. Connectez votre repo GitHub à Netlify"
echo "2. Assurez-vous que Netlify utilise les paramètres suivants :"
echo "   - Build command: npm run build:netlify"
echo "   - Publish directory: (laisser vide - géré par le plugin)"
echo "   - Node version: 18"
echo "3. Déployez !"
