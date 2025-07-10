#!/bin/bash

echo "🧪 Test des redirections admin en local"
echo "========================================"

# Vérifier si le build existe
if [ ! -d "out" ]; then
    echo "❌ Le dossier 'out' n'existe pas. Lancement du build..."
    npm run build
    cp public/_redirects out/
fi

echo "📂 Fichiers admin présents :"
ls -la out/admin/

echo ""
echo "🌐 Démarrage du serveur de test..."
echo "   Accès admin : http://localhost:3000/admin/"
echo "   Debug       : http://localhost:3000/admin/debug.html"
echo "   Admin CMS   : http://localhost:3000/admin/index.html"
echo ""
echo "🛑 Pour arrêter : Ctrl+C"
echo ""

# Démarrer un serveur simple
npx serve out -l 3000
