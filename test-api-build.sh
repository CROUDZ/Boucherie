#!/bin/bash

echo "🧪 Test de l'API build-download..."

# Vérifier que le serveur dev est en cours
if ! curl -s http://localhost:3000 > /dev/null; then
    echo "❌ Le serveur de développement n'est pas en cours"
    echo "Lancez 'npm run dev:admin' dans un autre terminal"
    exit 1
fi

echo "✅ Serveur détecté"

# Tester l'API de build
echo "🔨 Test de l'API build-download..."
echo "⚠️  Ceci peut prendre plusieurs minutes..."

response=$(curl -s -w "%{http_code}" -X POST http://localhost:3000/api/build-download \
    -H "Content-Type: application/json" \
    -d "{}" \
    --max-time 600 \
    -o test-api-build.zip)

http_code="${response: -3}"

if [ "$http_code" = "200" ]; then
    if [ -f "test-api-build.zip" ] && [ -s "test-api-build.zip" ]; then
        file_size=$(stat -c%s "test-api-build.zip" 2>/dev/null || stat -f%z "test-api-build.zip" 2>/dev/null)
        echo "✅ API build-download fonctionne!"
        echo "📦 Fichier créé: test-api-build.zip (${file_size} bytes)"
        
        # Test de l'intégrité du ZIP
        if unzip -t test-api-build.zip >/dev/null 2>&1; then
            echo "✅ Le fichier ZIP est valide"
        else
            echo "⚠️  Le fichier ZIP semble corrompu"
        fi
        
        # Nettoyage
        rm -f test-api-build.zip
    else
        echo "❌ Fichier vide ou non créé"
        exit 1
    fi
else
    echo "❌ Erreur HTTP: $http_code"
    if [ -f "test-api-build.zip" ]; then
        echo "Contenu de la réponse:"
        cat test-api-build.zip
        rm -f test-api-build.zip
    fi
    exit 1
fi

echo "🎉 Test API terminé avec succès!"
