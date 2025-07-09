#!/bin/bash

echo "🚀 Démarrage du CMS en mode développement local..."

# Installer netlify-cms-proxy-server si pas encore installé
if ! command -v netlify-cms-proxy-server &> /dev/null; then
    echo "📦 Installation de netlify-cms-proxy-server..."
    npm install -g netlify-cms-proxy-server
fi

# Démarrer le proxy server en arrière-plan
echo "🔧 Démarrage du proxy server..."
netlify-cms-proxy-server &
PROXY_PID=$!

echo "🌐 Proxy server démarré (PID: $PROXY_PID)"
echo "📍 URL: http://localhost:8081/api/v1"
echo ""
echo "ℹ️  Maintenant vous pouvez aller sur http://localhost:3000/admin"
echo "ℹ️  En mode local, pas besoin d'authentification!"
echo ""
echo "🛑 Pour arrêter le proxy: kill $PROXY_PID"

# Garder le script actif
wait $PROXY_PID
