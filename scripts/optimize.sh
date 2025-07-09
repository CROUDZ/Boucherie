# Script de maintenance et optimisation

# Nettoyage des caches
echo "🧹 Nettoyage des caches..."
rm -rf .next/cache
rm -rf node_modules/.cache

# Installation des dépendances
echo "📦 Installation des dépendances..."
npm install

# Vérification des erreurs TypeScript
echo "🔍 Vérification TypeScript..."
npx tsc --noEmit

# Build de production pour test
echo "🚀 Build de production..."
npm run build

# Démarrage du serveur
echo "✅ Site prêt ! Démarrage du serveur..."
npm run dev
