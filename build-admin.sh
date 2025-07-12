#!/bin/bash

# Script de build simple pour l'admin
echo "🚀 Démarrage du build de production..."

# Nettoyer les anciens builds
if [ -d "out" ]; then
    echo "🧹 Nettoyage du dossier out..."
    rm -rf out
fi

if [ -f "boucherie-build.tar.gz" ]; then
    echo "🧹 Suppression de l'ancienne archive..."
    rm -f boucherie-build.tar.gz
fi

# Copier le contenu
echo "📋 Copie du contenu..."
npm run copy-content

# Faire le build Next.js sans export statique pour l'admin
echo "🔨 Build Next.js en cours..."
npm run build:static

# Vérifier que le build a réussi
if [ ! -d "out" ]; then
    echo "❌ Erreur: Le dossier 'out' n'a pas été créé"
    exit 1
fi

# Créer l'archive
echo "📦 Création de l'archive..."
tar -czf boucherie-build.tar.gz -C out .

# Vérifier que l'archive a été créée
if [ ! -f "boucherie-build.tar.gz" ]; then
    echo "❌ Erreur: L'archive n'a pas été créée"
    exit 1
fi

echo "✅ Build terminé avec succès!"
echo "📦 Archive créée: boucherie-build.tar.gz ($(du -h boucherie-build.tar.gz | cut -f1))"
echo "🎉 Prêt pour téléchargement!"

# Copier l'archive dans le dossier public pour qu'elle soit accessible
cp boucherie-build.tar.gz public/
