#!/bin/bash

# Script de vérification SEO pour Boucherie Artisanale
echo "🔍 Vérification SEO - Boucherie Artisanale"
echo "=========================================="

# Vérification de l'URL de base
BASE_URL="http://localhost:3000"

echo ""
echo "📋 Tests de base:"

# Test du sitemap
echo -n "Sitemap.xml: "
if curl -s "$BASE_URL/sitemap.xml" | grep -q "urlset"; then
    echo "✅ OK"
else
    echo "❌ ERREUR"
fi

# Test du robots.txt
echo -n "Robots.txt: "
if curl -s "$BASE_URL/robots.txt" | grep -q "User-agent"; then
    echo "✅ OK"
else
    echo "❌ ERREUR"
fi

# Test du manifest
echo -n "Manifest.webmanifest: "
if curl -s "$BASE_URL/manifest.webmanifest" | grep -q "name"; then
    echo "✅ OK"
else
    echo "❌ ERREUR"
fi

# Test de la page principale
echo -n "Page principale (HTML valide): "
if curl -s "$BASE_URL/" | grep -q "<!DOCTYPE html>"; then
    echo "✅ OK"
else
    echo "❌ ERREUR"
fi

echo ""
echo "🏷️  Vérifications des métadonnées:"

# Vérification du titre
echo -n "Title tag: "
TITLE=$(curl -s "$BASE_URL/" | grep -o '<title[^>]*>[^<]*</title>' | sed 's/<[^>]*>//g')
if [ ${#TITLE} -gt 30 ] && [ ${#TITLE} -lt 60 ]; then
    echo "✅ OK ($TITLE)"
else
    echo "⚠️  ATTENTION - Longueur: ${#TITLE} caractères ($TITLE)"
fi

# Vérification de la meta description
echo -n "Meta description: "
DESC=$(curl -s "$BASE_URL/" | grep -o 'name="description"[^>]*content="[^"]*"' | sed 's/.*content="//g' | sed 's/".*//g')
if [ ${#DESC} -gt 120 ] && [ ${#DESC} -lt 160 ]; then
    echo "✅ OK (${#DESC} caractères)"
else
    echo "⚠️  ATTENTION - Longueur: ${#DESC} caractères"
fi

# Vérification des Open Graph
echo -n "Open Graph tags: "
if curl -s "$BASE_URL/" | grep -q 'property="og:title"'; then
    echo "✅ OK"
else
    echo "❌ ERREUR"
fi

# Vérification du JSON-LD
echo -n "JSON-LD (Schema.org): "
if curl -s "$BASE_URL/" | grep -q 'application/ld+json'; then
    echo "✅ OK"
else
    echo "❌ ERREUR"
fi

echo ""
echo "📱 Tests techniques:"

# Test de la responsivité
echo -n "Meta viewport: "
if curl -s "$BASE_URL/" | grep -q 'name="viewport"'; then
    echo "✅ OK"
else
    echo "❌ ERREUR"
fi

# Test du canonical
echo -n "Canonical URL: "
if curl -s "$BASE_URL/" | grep -q 'rel="canonical"'; then
    echo "✅ OK"
else
    echo "❌ ERREUR"
fi

# Test de la langue
echo -n "Attribut lang: "
if curl -s "$BASE_URL/" | grep -q 'lang="fr"'; then
    echo "✅ OK"
else
    echo "❌ ERREUR"
fi

echo ""
echo "🚀 Recommandations supplémentaires:"
echo "1. Ajoutez des images optimisées avec alt text"
echo "2. Implémentez un système de cache pour améliorer la vitesse"
echo "3. Optimisez les Core Web Vitals"
echo "4. Ajoutez des reviews authentiques"
echo "5. Créez du contenu de blog pour améliorer l'autorité"
echo "6. Configurez Google Search Console et Google Analytics"
echo "7. Ajoutez des liens internes pertinents"
echo "8. Optimisez pour la recherche locale"

echo ""
echo "✅ Vérification terminée !"
