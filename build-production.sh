#!/bin/bash

# Script de build et déploiement pour Netlify
# Ce script prépare l'application pour la production

echo "🔧 Nettoyage des anciens builds..."
rm -rf .next out .netlify

echo "🔧 Installation des dépendances..."
npm ci --production=false

echo "🏗️ Build de l'application..."
npm run build

echo "📁 Copie des fichiers de redirection..."
cp public/_redirects out/

echo "✅ Build terminé avec succès!"
echo "Le dossier 'out' contient l'application prête pour le déploiement"
echo ""
echo "Pour déployer sur Netlify :"
echo "1. Connectez votre repository à Netlify"
echo "2. Configurez Netlify Identity dans le dashboard Netlify"
echo "3. Activez Git Gateway dans les paramètres d'Identity"
echo "4. Le site sera automatiquement déployé"
