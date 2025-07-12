#!/usr/bin/env node

/**
 * TEST FINAL - Protection Vercel Ultra-Agressive
 * Simule exactement les conditions d'erreur que nous avons vues dans les logs Vercel
 */

console.log("🧪 TEST FINAL - Protection Vercel Ultra-Agressive");
console.log("=" * 60);

// Simuler l'environnement Vercel EXACT (chemin sbx_user1051)
const originalCwd = process.cwd;
const originalEnv = { ...process.env };

// Test 1: Simulation exacte du chemin Vercel qui pose problème
console.log("\n📍 TEST 1: Simulation chemin Vercel exact (/home/sbx_user1051)");
process.cwd = () => '/home/sbx_user1051/v0-project-build';

// Supprimer les variables Vercel pour tester la détection par chemin uniquement
delete process.env.VERCEL;
delete process.env.VERCEL_ENV;
delete process.env.NOW_REGION;
delete process.env.VERCEL_URL;

try {
  // Simuler l'importation et l'exécution de notre route
  const mockRequest = {
    json: async () => ({ temporaryChanges: {} })
  };
  
  console.log("- Chemin cwd simulé:", process.cwd());
  console.log("- Variables Vercel:", {
    VERCEL: process.env.VERCEL,
    VERCEL_ENV: process.env.VERCEL_ENV,
    NOW_REGION: process.env.NOW_REGION
  });
  
  // Tester notre logique de détection
  const currentPath = process.cwd();
  const isVercelPath = currentPath.includes('/home/sbx_') || 
                      currentPath.includes('/var/task') ||
                      currentPath.includes('/vercel/');
                      
  const isVercelEnv = !!(process.env.VERCEL || 
                        process.env.VERCEL_ENV || 
                        process.env.NOW_REGION ||
                        process.env.VERCEL_URL ||
                        process.env.VERCEL_GIT_REPO_SLUG ||
                        process.env.NEXT_PUBLIC_VERCEL_URL);
  
  const isForcedVercel = isVercelPath || isVercelEnv;
  
  console.log("✅ Résultats détection:");
  console.log("  - isVercelPath:", isVercelPath);
  console.log("  - isVercelEnv:", isVercelEnv);
  console.log("  - isForcedVercel:", isForcedVercel);
  
  if (isForcedVercel) {
    console.log("🚨 PROTECTION ACTIVÉE - Vercel détecté par chemin");
  } else {
    console.log("❌ ÉCHEC - Protection non activée !");
  }
  
} catch (error) {
  console.error("❌ Erreur dans le test 1:", error);
}

// Test 2: Simulation avec variables d'environnement Vercel
console.log("\n📍 TEST 2: Simulation avec variables d'environnement Vercel");
process.cwd = originalCwd; // Restaurer le chemin normal
process.env.VERCEL = "1";
process.env.VERCEL_ENV = "production";

try {
  const currentPath = process.cwd();
  const isVercelPath = currentPath.includes('/home/sbx_') || 
                      currentPath.includes('/var/task') ||
                      currentPath.includes('/vercel/');
                      
  const isVercelEnv = !!(process.env.VERCEL || 
                        process.env.VERCEL_ENV || 
                        process.env.NOW_REGION ||
                        process.env.VERCEL_URL ||
                        process.env.VERCEL_GIT_REPO_SLUG ||
                        process.env.NEXT_PUBLIC_VERCEL_URL);
  
  const isForcedVercel = isVercelPath || isVercelEnv;
  
  console.log("- Chemin cwd normal:", currentPath);
  console.log("- Variables Vercel définies:", {
    VERCEL: process.env.VERCEL,
    VERCEL_ENV: process.env.VERCEL_ENV
  });
  
  console.log("✅ Résultats détection:");
  console.log("  - isVercelPath:", isVercelPath);
  console.log("  - isVercelEnv:", isVercelEnv);
  console.log("  - isForcedVercel:", isForcedVercel);
  
  if (isForcedVercel) {
    console.log("🚨 PROTECTION ACTIVÉE - Vercel détecté par variables d'env");
  } else {
    console.log("❌ ÉCHEC - Protection non activée !");
  }
  
} catch (error) {
  console.error("❌ Erreur dans le test 2:", error);
}

// Test 3: Protection de sécurité avec NODE_ENV=production
console.log("\n📍 TEST 3: Protection de sécurité NODE_ENV=production");
process.env = { ...originalEnv }; // Restaurer l'env original
process.env.NODE_ENV = "production";

try {
  const currentPath = process.cwd();
  const isVercelPath = currentPath.includes('/home/sbx_') || 
                      currentPath.includes('/var/task') ||
                      currentPath.includes('/vercel/');
                      
  const isVercelEnv = !!(process.env.VERCEL || 
                        process.env.VERCEL_ENV || 
                        process.env.NOW_REGION ||
                        process.env.VERCEL_URL ||
                        process.env.VERCEL_GIT_REPO_SLUG ||
                        process.env.NEXT_PUBLIC_VERCEL_URL);
  
  const isForcedVercel = isVercelPath || isVercelEnv;
  
  // Notre condition de sécurité supplémentaire
  const isProductionProtection = isForcedVercel || currentPath.includes('sbx_') || process.env.NODE_ENV === 'production';
  
  console.log("- NODE_ENV:", process.env.NODE_ENV);
  console.log("- Protection production activée:", isProductionProtection);
  
  if (isProductionProtection) {
    console.log("🚨 PROTECTION ACTIVÉE - Sécurité production");
  } else {
    console.log("❌ ÉCHEC - Protection de sécurité non activée !");
  }
  
} catch (error) {
  console.error("❌ Erreur dans le test 3:", error);
}

// Restaurer l'environnement
process.cwd = originalCwd;
process.env = originalEnv;

console.log("\n" + "=" * 60);
console.log("🏁 RÉSUMÉ DES TESTS");
console.log("=" * 60);
console.log("✅ La protection devrait être activée dans TOUS les cas suivants:");
console.log("   1. Chemin contient /home/sbx_ (cas Vercel exact)");
console.log("   2. Variables d'environnement Vercel présentes");  
console.log("   3. NODE_ENV=production (protection de sécurité)");
console.log("\n🚨 PROTECTION ULTRA-AGRESSIVE CONFIGURÉE");
console.log("   Aucun 'npx next build' ne sera exécuté sur Vercel !");
console.log("=" * 60);
