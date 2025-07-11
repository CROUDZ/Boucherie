#!/bin/bash

echo "🧹 Nettoyage complet du projet..."

# Arrêter tous les processus Next.js
echo "⏹️ Arrêt des processus Next.js..."
pkill -f "next" || true

# Supprimer tous les fichiers de cache et builds
echo "🗑️ Suppression des fichiers de cache..."
rm -rf .next
rm -rf .next-cache
rm -rf out
rm -rf node_modules/.cache
rm -rf .cache
rm -rf dist

# Supprimer les fichiers de lock temporaires
echo "🔧 Nettoyage des fichiers temporaires..."
rm -f .next/**/*.lock 2>/dev/null || true
rm -f *.tsbuildinfo 2>/dev/null || true

# Vérifier si des répertoires pages/ existent (ils ne devraient pas avec App Router)
if [ -d "pages" ]; then
    echo "⚠️ Attention: Répertoire 'pages/' détecté - suppression pour éviter les conflits App Router..."
    rm -rf pages
fi

if [ -d "src/pages" ]; then
    echo "⚠️ Attention: Répertoire 'src/pages/' détecté - suppression pour éviter les conflits App Router..."
    rm -rf src/pages
fi

# Nettoyer les modules Node.js si nécessaire
if [ "$1" = "--full" ]; then
    echo "💎 Nettoyage complet des node_modules..."
    rm -rf node_modules
    echo "📦 Réinstallation des dépendances..."
    npm install
fi

echo "✅ Nettoyage terminé!"
echo "🚀 Vous pouvez maintenant relancer 'npm run dev:admin' ou 'npm run build:static'"
