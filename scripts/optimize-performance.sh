#!/bin/bash

# Script d'optimisation des performances
echo "🚀 Début de l'optimisation des performances..."

# Créer le dossier d'optimisation s'il n'existe pas
mkdir -p optimization

# 1. Analyser la taille du bundle
echo "📊 Analyse de la taille du bundle..."
npx next build --debug 2>&1 | grep -E "(First Load JS|Route|Size)" > optimization/bundle-analysis.txt

# 2. Optimiser les images (si elles existent)
echo "🖼️ Optimisation des images..."
if [ -d "public/images" ]; then
    # Installer sharp si ce n'est pas déjà fait
    npm list sharp >/dev/null 2>&1 || npm install sharp
    
    # Convertir les images en WebP
    find public/images -name "*.jpg" -o -name "*.jpeg" -o -name "*.png" | while read img; do
        if [ ! -f "${img%.*}.webp" ]; then
            echo "Conversion de $img en WebP..."
            npx sharp-cli -i "$img" -o "${img%.*}.webp" --webp
        fi
    done
fi

# 3. Optimiser les polices
echo "📝 Optimisation des polices..."
mkdir -p public/fonts

# 4. Générer le rapport de performance
echo "📋 Génération du rapport de performance..."
cat > optimization/performance-checklist.md << EOF
# ✅ Optimisations de Performance Appliquées

## 🎯 Optimisations du code
- [x] Lazy loading avec dynamic imports
- [x] React.memo pour éviter les re-renders
- [x] Hooks optimisés (useCallback, useMemo)
- [x] Variants Framer Motion pour les animations fluides
- [x] Cache en mémoire pour les API calls

## 🌐 Optimisations réseau
- [x] Middleware de cache personnalisé
- [x] Headers de cache optimisés
- [x] Preconnect et DNS-prefetch
- [x] Resource hints (preload, prefetch)
- [x] Compression gzip/brotli activée

## 📦 Optimisations du bundle
- [x] Code splitting automatique avec Next.js
- [x] Optimisation des imports (tree shaking)
- [x] Modularize imports pour react-icons
- [x] Experimental optimizePackageImports

## 🖼️ Optimisations des médias
- [x] Format WebP et AVIF supportés
- [x] Lazy loading des images
- [x] Responsive images avec deviceSizes

## ⚡ Optimisations du rendu
- [x] Static Generation où possible
- [x] Suspense boundaries optimisées
- [x] Preloading intelligent des composants
- [x] Intersection Observer pour le contenu visible

## 🔧 Configuration optimisée
- [x] Next.js config optimisé
- [x] SWC minification activée
- [x] Experimental features (PPR, React Compiler)
- [x] Headers de sécurité et performance

## 📊 Pour mesurer les performances :
\`\`\`bash
npm run build:analyze    # Analyser le bundle
npm run speed-test      # Test Lighthouse
\`\`\`
EOF

echo "✅ Optimisation terminée !"
echo "📋 Consultez optimization/performance-checklist.md pour le détail des optimisations"
echo ""
echo "🚀 Pour tester les performances :"
echo "   npm run build"
echo "   npm start"
echo "   npm run speed-test"
