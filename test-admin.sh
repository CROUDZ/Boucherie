#!/bin/bash

# Script pour tester l'administration en local
# Utilise Netlify CLI pour simuler l'environnement Netlify

echo "🔧 Installation des dépendances si nécessaire..."
npm install

echo "🏗️ Build du projet..."
npm run build

echo "🚀 Démarrage du serveur de développement Netlify..."
echo "Vous pourrez accéder à l'admin sur : http://localhost:8888/admin/"
echo "Pour arrêter le serveur : Ctrl+C"

# Vérifier si netlify CLI est installé
if ! command -v netlify &> /dev/null; then
    echo "⚠️ Netlify CLI n'est pas installé."
    echo "Installation en cours..."
    npm install -g netlify-cli
fi

# Lancer le serveur de développement Netlify
netlify dev --port=8888
