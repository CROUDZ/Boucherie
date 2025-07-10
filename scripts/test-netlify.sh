#!/bin/bash

# Test script pour vérifier la compatibilité Netlify
echo "🔧 Test de la configuration Netlify..."

# Vérifier que le dossier out existe après le build
if [ ! -d "out" ]; then
    echo "❌ Erreur: Le dossier 'out' n'existe pas après le build"
    exit 1
fi

# Vérifier les fichiers essentiels
if [ ! -f "out/index.html" ]; then
    echo "❌ Erreur: index.html manquant dans le dossier out"
    exit 1
fi

if [ ! -d "out/_next" ]; then
    echo "❌ Erreur: Dossier _next manquant"
    exit 1
fi

if [ ! -d "out/api" ]; then
    echo "❌ Erreur: Dossier api manquant"
    exit 1
fi

# Vérifier les fichiers de contenu
for file in home.json products.json about.json contact.json; do
    if [ ! -f "out/api/content/$file" ]; then
        echo "❌ Erreur: $file manquant dans out/api/content/"
        exit 1
    fi
done

echo "✅ Tous les tests passent ! L'application est prête pour Netlify."
echo "📁 Contenu du dossier out:"
ls -la out/

echo ""
echo "📁 Contenu de out/api/content:"
ls -la out/api/content/

echo ""
echo "🌐 Pour tester localement, utilisez: npm start"
echo "🚀 Pour déployer sur Netlify, le dossier 'out' sera automatiquement publié"
