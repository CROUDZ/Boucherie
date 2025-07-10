#!/bin/bash

echo "🚀 Démarrage du serveur de développement avec administration..."
echo ""
echo "📋 Fonctionnalités disponibles :"
echo "   • Site principal : http://localhost:3000"
echo "   • Administration : http://localhost:3000/admin"
echo ""
echo "⚠️  Note : Pour tester l'authentification complète, vous devez :"
echo "   1. Déployer sur Netlify"
echo "   2. Activer Netlify Identity dans les paramètres"
echo "   3. Activer Git Gateway"
echo ""
echo "📖 Voir ADMIN_README.md pour les instructions complètes"
echo ""

npm run dev
