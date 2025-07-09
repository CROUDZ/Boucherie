#!/bin/bash

# Script de déploiement pour Boucherie Tradition
# Ce script construit le site et prépare les fichiers pour le déploiement

echo "🔨 Construction du site Boucherie Tradition..."

# Nettoyer les builds précédents
rm -rf out/ .next/

# Installer les dépendances si nécessaire
if [ ! -d "node_modules" ]; then
    echo "📦 Installation des dépendances..."
    npm install
fi

# Construire le site
echo "🏗️ Construction en cours..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Construction réussie !"
    echo ""
    echo "📁 Fichiers de déploiement disponibles dans le dossier 'out/'"
    echo ""
    echo "🚀 Pour déployer le site :"
    echo "   1. Uploadez tout le contenu du dossier 'out/' vers votre hébergeur"
    echo "   2. Pointez votre domaine vers le fichier index.html"
    echo ""
    echo "📋 Checklist avant déploiement :"
    echo "   ☐ Remplacer les images de démonstration par de vraies photos"
    echo "   ☐ Compléter les informations de contact réelles"
    echo "   ☐ Mettre à jour les mentions légales"
    echo "   ☐ Vérifier les horaires d'ouverture"
    echo "   ☐ Tester le site sur mobile et desktop"
    echo ""
    echo "🌐 Le site est prêt à être déployé !"
else
    echo "❌ Erreur lors de la construction"
    exit 1
fi
