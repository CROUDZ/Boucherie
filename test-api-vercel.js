#!/usr/bin/env node

/**
 * Test de l'API build en simulant Vercel via les variables d'environnement
 */

// Sauvegarder les variables d'origine
const originalVercel = process.env.VERCEL;
const originalVercelEnv = process.env.VERCEL_ENV;

// Simuler Vercel
process.env.VERCEL = '1';
process.env.VERCEL_ENV = 'production';

console.log('🧪 Test de l\'API build avec simulation Vercel...');

async function testAPIWithVercelSimulation() {
  try {
    const response = await fetch('http://localhost:3003/api/build/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        temporaryChanges: {
          home: {
            hero: {
              title: "TEST API VERCEL - Boucherie Artisanale",
              subtitle: "Build généré via API en mode Vercel simulé"
            }
          }
        }
      })
    });

    const result = await response.json();
    
    console.log('📊 Résultat de l\'API:', {
      success: result.success,
      platform: result.platform,
      message: result.message,
      fileCount: result.fileCount,
      downloadAvailable: result.downloadAvailable
    });

    if (result.success) {
      console.log('✅ Test API réussi !');
      
      if (result.platform === 'vercel') {
        console.log('🎯 Platform Vercel détectée correctement !');
      } else {
        console.log('⚠️ Platform détectée:', result.platform);
      }
      
      return true;
    } else {
      console.log('❌ Test API échoué:', result.message);
      if (result.details) {
        console.log('🔍 Détails:', result.details);
      }
      return false;
    }
    
  } catch (error) {
    console.error('❌ Erreur lors du test API:', error.message);
    return false;
  } finally {
    // Restaurer les variables d'origine
    if (originalVercel) {
      process.env.VERCEL = originalVercel;
    } else {
      delete process.env.VERCEL;
    }
    
    if (originalVercelEnv) {
      process.env.VERCEL_ENV = originalVercelEnv;
    } else {
      delete process.env.VERCEL_ENV;
    }
  }
}

if (require.main === module) {
  testAPIWithVercelSimulation().then(success => {
    process.exit(success ? 0 : 1);
  });
}
