#!/bin/bash

echo "🚀 Déploiement sur Netlify et test de fonctionnement..."

# 1. Build le projet
echo "📦 Building the project..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed!"
    exit 1
fi

echo "✅ Build réussi!"

# 2. Vérifier que les assets existent dans out/
echo "🔍 Vérification des assets générés..."

CSS_FILE=$(find out/_next/static/css -name "*.css" | head -1)
JS_FILES=$(find out/_next/static/chunks -name "*.js" | head -3)

if [ -z "$CSS_FILE" ]; then
    echo "❌ Aucun fichier CSS trouvé!"
    exit 1
fi

if [ -z "$JS_FILES" ]; then
    echo "❌ Aucun fichier JS trouvé!"
    exit 1
fi

echo "✅ Assets trouvés:"
echo "   CSS: $CSS_FILE"
echo "   JS: $(echo $JS_FILES | tr '\n' ' ')"

# 3. Vérifier la configuration Netlify
echo "🔧 Vérification de la configuration Netlify..."

if [ ! -f "netlify.toml" ]; then
    echo "❌ netlify.toml non trouvé!"
    exit 1
fi

if [ ! -f "public/_redirects" ]; then
    echo "❌ public/_redirects non trouvé!"
    exit 1
fi

if [ ! -f "public/_headers" ]; then
    echo "❌ public/_headers non trouvé!"
    exit 1
fi

echo "✅ Configuration Netlify OK"

# 4. Commit et deploy automatique (si vous avez configuré Netlify)
echo "📤 Pushing to git for Netlify auto-deploy..."

git add -A
git commit -m "Fix: Corriger les redirections Netlify pour les assets statiques

- Exclure explicitement les assets _next/*, /fonts/*, *.js, *.css des redirections SPA
- Ajouter des headers MIME explicites pour tous les types de fichiers
- Réorganiser l'ordre des redirections pour éviter les conflits
- Tester la résolution du problème de 'chargement infini'"

echo "🎯 Vous pouvez maintenant:"
echo "   1. git push pour déclencher le déploiement Netlify"
echo "   2. Tester votre site déployé"
echo ""
echo "🧪 Pour tester localement avant le push:"
echo "   python3 -m http.server 3001"
echo "   puis ouvrir http://localhost:3001"
echo ""
echo "✅ Script terminé avec succès!"
