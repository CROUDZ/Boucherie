#!/bin/bash

echo "🧪 Test de build statique..."

# Nettoyer avant le test
echo "🧹 Nettoyage..."
rm -rf .next out

# Lancer le build
echo "🔨 Build en cours..."
npm run build:static

# Vérifier le résultat
if [ -d "out" ]; then
    echo "✅ Build réussi! Dossier 'out' créé."
    echo "📁 Contenu du dossier out:"
    ls -la out/
    echo ""
    echo "📄 Pages statiques générées:"
    find out -name "*.html" | head -10
else
    echo "❌ Erreur: Le dossier 'out' n'a pas été créé."
    exit 1
fi

echo ""
echo "🎉 Test de build terminé avec succès!"
