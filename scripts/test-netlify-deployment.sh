#!/bin/bash

# Script de test post-déploiement Netlify
# Valide que les assets JS/CSS sont servis avec les bons types MIME

SITE_URL="${1:-https://your-site.netlify.app}"

if [ "$SITE_URL" = "https://your-site.netlify.app" ]; then
    echo "⚠️  Usage: $0 <votre-url-netlify>"
    echo "   Exemple: $0 https://your-site.netlify.app"
    echo ""
    echo "ℹ️  Vous pouvez aussi modifier la variable SITE_URL dans ce script"
    echo "   ou l'exporter: export SITE_URL=https://your-site.netlify.app"
    if [ -n "$SITE_URL_ENV" ]; then
        SITE_URL="$SITE_URL_ENV"
        echo "🔧 Utilisation de SITE_URL_ENV: $SITE_URL"
    else
        exit 1
    fi
fi

echo "🧪 Test du site déployé: $SITE_URL"
echo "════════════════════════════════════════════════════"

# 1. Test de la page principale
echo "🏠 Test de la page principale..."
MAIN_PAGE_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$SITE_URL")

if [ "$MAIN_PAGE_STATUS" = "200" ]; then
    echo "✅ Page principale: OK ($MAIN_PAGE_STATUS)"
else
    echo "❌ Page principale: Erreur ($MAIN_PAGE_STATUS)"
    exit 1
fi

# 2. Récupération des chemins d'assets depuis l'HTML
echo ""
echo "🔍 Récupération des chemins d'assets..."
HTML_CONTENT=$(curl -s "$SITE_URL")

CSS_PATH=$(echo "$HTML_CONTENT" | grep -o '/_next/static/css/[^"]*\.css' | head -1)
JS_PATH=$(echo "$HTML_CONTENT" | grep -o '/_next/static/chunks/[^"]*\.js' | head -1)

if [ -z "$CSS_PATH" ]; then
    echo "❌ Impossible de trouver le chemin CSS dans l'HTML"
    exit 1
fi

if [ -z "$JS_PATH" ]; then
    echo "❌ Impossible de trouver le chemin JS dans l'HTML"
    exit 1
fi

echo "📄 CSS trouvé: $CSS_PATH"
echo "📄 JS trouvé: $JS_PATH"

# 3. Test du fichier CSS
echo ""
echo "🎨 Test du fichier CSS..."
CSS_HEADERS=$(curl -s -I "$SITE_URL$CSS_PATH")
CSS_STATUS=$(echo "$CSS_HEADERS" | grep "HTTP" | awk '{print $2}')
CSS_CONTENT_TYPE=$(echo "$CSS_HEADERS" | grep -i "content-type" | cut -d' ' -f2- | tr -d '\r')

echo "   Status: $CSS_STATUS"
echo "   Content-Type: $CSS_CONTENT_TYPE"

if [ "$CSS_STATUS" = "200" ] && echo "$CSS_CONTENT_TYPE" | grep -q "text/css"; then
    echo "✅ CSS: OK - Type MIME correct"
else
    echo "❌ CSS: Problème détecté!"
    echo "   Headers complets:"
    echo "$CSS_HEADERS" | sed 's/^/   /'
fi

# 4. Test du fichier JavaScript
echo ""
echo "⚡ Test du fichier JavaScript..."
JS_HEADERS=$(curl -s -I "$SITE_URL$JS_PATH")
JS_STATUS=$(echo "$JS_HEADERS" | grep "HTTP" | awk '{print $2}')
JS_CONTENT_TYPE=$(echo "$JS_HEADERS" | grep -i "content-type" | cut -d' ' -f2- | tr -d '\r')

echo "   Status: $JS_STATUS"
echo "   Content-Type: $JS_CONTENT_TYPE"

if [ "$JS_STATUS" = "200" ] && (echo "$JS_CONTENT_TYPE" | grep -q "application/javascript" || echo "$JS_CONTENT_TYPE" | grep -q "text/javascript"); then
    echo "✅ JavaScript: OK - Type MIME correct"
else
    echo "❌ JavaScript: Problème détecté!"
    echo "   Headers complets:"
    echo "$JS_HEADERS" | sed 's/^/   /'
fi

# 5. Test que les assets ne retournent pas du HTML
echo ""
echo "🔍 Vérification que les assets ne retournent pas du HTML..."

CSS_FIRST_LINE=$(curl -s "$SITE_URL$CSS_PATH" | head -1)
JS_FIRST_LINE=$(curl -s "$SITE_URL$JS_PATH" | head -1)

if echo "$CSS_FIRST_LINE" | grep -q "<!DOCTYPE"; then
    echo "❌ CSS retourne du HTML! (Problème de redirection)"
    echo "   Première ligne: $CSS_FIRST_LINE"
else
    echo "✅ CSS: Contenu correct (pas d'HTML)"
fi

if echo "$JS_FIRST_LINE" | grep -q "<!DOCTYPE"; then
    echo "❌ JavaScript retourne du HTML! (Problème de redirection)"
    echo "   Première ligne: $JS_FIRST_LINE"
else
    echo "✅ JavaScript: Contenu correct (pas d'HTML)"
fi

# 6. Test des redirections API
echo ""
echo "🔗 Test des redirections API..."
API_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$SITE_URL/api/content/home.json")

if [ "$API_STATUS" = "200" ]; then
    echo "✅ API: OK ($API_STATUS)"
else
    echo "⚠️  API: Status ($API_STATUS) - Vérifiez si c'est normal"
fi

echo ""
echo "════════════════════════════════════════════════════"
echo "📊 Résumé du test:"
echo "   🏠 Page principale: $MAIN_PAGE_STATUS"
echo "   🎨 CSS: $CSS_STATUS ($CSS_CONTENT_TYPE)"
echo "   ⚡ JavaScript: $JS_STATUS ($JS_CONTENT_TYPE)"
echo "   🔗 API: $API_STATUS"
echo ""

# Conclusion
if [ "$MAIN_PAGE_STATUS" = "200" ] && [ "$CSS_STATUS" = "200" ] && [ "$JS_STATUS" = "200" ] && ! echo "$CSS_FIRST_LINE$JS_FIRST_LINE" | grep -q "<!DOCTYPE"; then
    echo "🎉 SUCCÈS: Tous les tests sont passés!"
    echo "   Le problème de chargement infini devrait être résolu."
else
    echo "⚠️  PROBLÈME: Certains tests ont échoué."
    echo "   Vérifiez les détails ci-dessus."
fi
