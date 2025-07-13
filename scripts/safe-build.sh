#!/bin/bash

# 🏗️ SCRIPT DE BUILD SÉCURISÉ - Next.js 15
# Build statique avec gestion des erreurs et cache propre

set -e  # Arrêter en cas d'erreur

echo "🏗️ [SAFE BUILD] Build statique sécurisé Next.js 15..."

# Configuration des variables d'environnement
export FORCE_STATIC_EXPORT=true
export NEXT_PUBLIC_ADMIN_MODE=false
export NEXT_PUBLIC_STATIC_MODE=true
export NODE_ENV=production

# Fonction de gestion d'erreur
handle_error() {
    echo "❌ [ERREUR] Build échoué à l'étape: $1"
    echo "💡 Essayez: npm run deep-clean && npm run safe-build"
    exit 1
}

# 1. Vérification préalable
echo "1️⃣ Vérification de l'environnement..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js n'est pas installé"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm n'est pas installé" 
    exit 1
fi

# 2. Nettoyage léger
echo "2️⃣ Nettoyage préventif..."
rm -rf .next/cache || true
rm -rf .build-meta.json || true

# 3. Vérification des dépendances
echo "3️⃣ Vérification des dépendances..."
if [ ! -d "node_modules" ]; then
    echo "📦 Installation des dépendances..."
    npm ci || handle_error "Installation des dépendances"
fi

# 4. Copie du contenu
echo "4️⃣ Copie du contenu JSON..."
npm run copy-content || handle_error "Copie du contenu"

# 5. Pre-build
echo "5️⃣ Exécution du pre-build..."
if [ -f "scripts/pre-build-static-v2.js" ]; then
    node scripts/pre-build-static-v2.js || handle_error "Pre-build"
fi

# 6. Build Next.js avec retry
echo "6️⃣ Build Next.js (avec retry)..."
build_attempts=0
max_attempts=2

while [ $build_attempts -lt $max_attempts ]; do
    if next build; then
        echo "✅ Build réussi"
        break
    else
        build_attempts=$((build_attempts + 1))
        echo "⚠️  Tentative $build_attempts/$max_attempts échouée"
        
        if [ $build_attempts -lt $max_attempts ]; then
            echo "🧹 Nettoyage du cache et nouvelle tentative..."
            rm -rf .next/cache || true
            sleep 2
        else
            handle_error "Build Next.js (après $max_attempts tentatives)"
        fi
    fi
done

# 7. Vérification du résultat
echo "7️⃣ Vérification du build..."
if [ ! -d "out" ]; then
    handle_error "Le dossier 'out' n'a pas été généré"
fi

if [ ! -f "out/index.html" ]; then
    handle_error "Le fichier 'out/index.html' n'existe pas"
fi

# 8. Post-build
echo "8️⃣ Exécution du post-build..."
if [ -f "scripts/post-build-static-v2.js" ]; then
    node scripts/post-build-static-v2.js || handle_error "Post-build"
fi

# 9. Résumé
echo ""
echo "✅ [SUCCESS] Build statique terminé avec succès !"
echo "📁 Fichiers générés dans: ./out/"
echo "📊 Taille du build: $(du -sh out 2>/dev/null | cut -f1)"
echo "🌐 Pour tester: npm run start"
echo ""
echo "📋 Étapes réalisées:"
echo "   ✅ Nettoyage préventif"
echo "   ✅ Copie du contenu JSON"
echo "   ✅ Pre-build"
echo "   ✅ Build Next.js avec export statique"
echo "   ✅ Post-build"
echo "   ✅ Vérification du résultat"
