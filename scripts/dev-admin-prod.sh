#!/bin/bash

# Script pour démarrer l'application en mode admin production
echo "🚀 Démarrage en mode admin production..."

# Configuration des variables d'environnement
export NODE_ENV=production
export NEXT_PUBLIC_ADMIN_MODE=true
export NEXT_PUBLIC_STATIC_MODE=false
export ADMIN_PASSWORD=admin123
export NEXT_PUBLIC_APP_VERSION=1.0.0

# Lancement du serveur
npm run dev
