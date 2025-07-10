#!/bin/bash

echo "📝 ÉDITEUR DE CONTENU SIMPLE"
echo "=============================="
echo ""
echo "Cette solution vous permet de :"
echo "✅ Modifier directement les fichiers JSON du dossier content/"
echo "✅ Interface web simple et intuitive"  
echo "✅ Sauvegarde automatique des modifications"
echo "✅ Aucune configuration Netlify nécessaire"
echo ""
echo "🚀 Démarrage du serveur..."

npm run build > /dev/null 2>&1
cp public/admin-simple.html out/

node server-admin.js
