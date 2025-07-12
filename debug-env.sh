#!/bin/bash

echo "=== Debug des variables d'environnement ==="
echo "NEXT_PUBLIC_ADMIN_MODE: $NEXT_PUBLIC_ADMIN_MODE"
echo "NEXT_PUBLIC_STATIC_MODE: $NEXT_PUBLIC_STATIC_MODE"
echo "FORCE_STATIC_EXPORT: $FORCE_STATIC_EXPORT"

echo ""
echo "=== Test des commandes ==="
echo "Pour tester, lancez:"
echo "1. npm run build:admin"
echo "2. npm run start:admin"
echo "Ou utilisez npm run start:smart"
