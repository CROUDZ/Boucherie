#!/bin/bash

echo "🔍 Test final de l'export statique pour Netlify"

# Vérifier que les fichiers sont bien présents
echo "✅ Vérification des fichiers critiques..."

FILES_TO_CHECK=(
    "out/index.html"
    "out/_next/static/chunks/4bd1b696-d1354b491c8c2d32.js"
    "out/_next/static/css/551d35c280e59d2b.css"
    "out/manifest.webmanifest"
    "out/icon-192x192.png"
    "out/icon-512x512.png"
    "out/content/home.json"
    "out/_redirects"
)

for file in "${FILES_TO_CHECK[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file existe"
    else
        echo "❌ $file manquant"
        exit 1
    fi
done

echo ""
echo "✅ Vérification des types MIME dans index.html..."

# Vérifier que index.html référence bien les assets
if grep -q "_next/static/chunks" out/index.html; then
    echo "✅ Références JavaScript trouvées"
else
    echo "❌ Références JavaScript manquantes"
    exit 1
fi

if grep -q "_next/static/css" out/index.html; then
    echo "✅ Références CSS trouvées"
else
    echo "❌ Références CSS manquantes"
    exit 1
fi

echo ""
echo "📊 Taille des fichiers principaux:"
ls -lh out/_next/static/chunks/*.js | awk '{print $9, $5}'
ls -lh out/_next/static/css/*.css | awk '{print $9, $5}'

echo ""
echo "🎉 Tous les tests sont passés ! Prêt pour le déploiement Netlify."
