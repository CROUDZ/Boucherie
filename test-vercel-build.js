#!/usr/bin/env node

// Script de test pour simuler un build sur Vercel
const fs = require('fs');
const path = require('path');

console.log('🧪 Test du build statique en mode Vercel...');

// Simuler les variables d'environnement Vercel
process.env.VERCEL = '1';
process.env.VERCEL_ENV = 'production';
process.env.NEXT_PUBLIC_ADMIN_MODE = 'true';

// Mock fetch pour tester l'API
const { NextRequest, NextResponse } = require('next/server');

async function testBuild() {
  try {
    // Importer directement la fonction de build
    const buildModule = require('./src/app/api/build/route.ts');
    
    console.log('📝 Création d\'une requête de test...');
    
    // Créer une requête simulée avec des changements temporaires
    const mockRequest = {
      json: async () => ({
        temporaryChanges: {
          home: {
            hero: {
              title: "Test Build Vercel - Boucherie Artisanale"
            }
          }
        }
      }),
      nextUrl: {
        origin: 'http://localhost:3003'
      }
    };
    
    console.log('🚀 Exécution du build...');
    const response = await buildModule.POST(mockRequest);
    
    const result = await response.json();
    
    if (result.success) {
      console.log('✅ Build test réussi !');
      console.log('📊 Résultat:', result);
    } else {
      console.log('❌ Build test échoué :', result.message);
      if (result.details) {
        console.log('🔍 Détails:', result.details);
      }
    }
    
  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
    console.error('Stack:', error.stack);
  }
}

if (require.main === module) {
  testBuild();
}

module.exports = { testBuild };
