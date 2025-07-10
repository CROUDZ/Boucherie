#!/bin/bash

echo "🚀 Démarrage de l'environnement de développement admin"
echo "======================================================"

# Vérifier si netlify CLI est installé
if ! command -v netlify &> /dev/null; then
    echo "⚠️  Netlify CLI n'est pas installé."
    echo "📦 Installation en cours..."
    npm install -g netlify-cli
    echo "✅ Netlify CLI installé"
fi

echo "🏗️  Build du projet..."
npm run build

echo "🔧 Configuration de l'environnement local..."

# Créer un fichier netlify.toml temporaire pour le dev si besoin
if [ ! -f netlify.toml ]; then
    echo "⚠️  Fichier netlify.toml manquant"
fi

echo ""
echo "🌐 Démarrage du serveur Netlify Dev..."
echo "   📱 Admin accessible sur : http://localhost:8888/admin/"
echo "   🔧 CMS direct         : http://localhost:8888/admin/index.html"
echo "   🔍 Debug             : http://localhost:8888/admin/debug.html"
echo ""
echo "ℹ️  Netlify Dev simule l'environnement de production avec :"
echo "   • Support de Netlify Identity"
echo "   • Redirections automatiques"
echo "   • Variables d'environnement"
echo ""
echo "🛑 Pour arrêter : Ctrl+C"
echo ""

# Démarrer netlify dev
netlify dev --port 8888
