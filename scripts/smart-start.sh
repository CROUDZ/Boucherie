#!/bin/bash

# Script pour démarrer l'application en détectant automatiquement le mode

# Vérifier si .next existe (build Next.js standard)
if [ -d ".next" ]; then
    echo "Build Next.js détecté, démarrage en mode admin..."
    NEXT_PUBLIC_ADMIN_MODE=true npm run start:admin
# Vérifier si out existe (export statique)
elif [ -d "out" ]; then
    echo "Export statique détecté, démarrage du serveur statique..."
    npm run start
else
    echo "Aucun build détecté. Veuillez d'abord exécuter 'npm run build:admin' ou 'npm run build:static'"
    exit 1
fi
