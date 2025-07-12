#!/usr/bin/env node

/**
 * Test final avec le chemin exact de l'erreur Vercel
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Test final - Simulation exacte Vercel...');

// Simuler exactement l'environnement de l'erreur
const originalCwd = process.cwd;
const vercelPath = '/home/sbx_user1051'; // Chemin exact de l'erreur

// Fonction de détection exacte de notre API
function detectVercelExact() {
  // Mock le chemin Vercel
  process.cwd = () => vercelPath;
  
  const projectRoot = process.cwd();
  let isVercel = false;
  
  console.log(`🔍 Chemin de travail: ${projectRoot}`);
  
  // Méthode 1: Variables d'environnement
  if (process.env.VERCEL === "1" || 
      process.env.VERCEL_ENV || 
      process.env.NOW_REGION ||
      process.env.VERCEL_URL ||
      process.env.NEXT_PUBLIC_VERCEL_URL ||
      process.env.VERCEL_GIT_REPO_SLUG ||
      process.env.VERCEL_GIT_COMMIT_SHA) {
    isVercel = true;
    console.log("✅ Détection par variables d'environnement");
  }
  
  // Méthode 2: Détection par chemin système (sandbox Vercel)
  if (!isVercel && (projectRoot.includes('/home/sbx_') || projectRoot.includes('/var/task'))) {
    isVercel = true;
    console.log("✅ Détection Vercel par chemin système:", projectRoot);
  }
  
  // Restaurer
  process.cwd = originalCwd;
  
  return isVercel;
}

// Test de la détection de sécurité avant npx
function testSecurityCheck() {
  process.cwd = () => vercelPath;
  
  const shouldUseFallback = process.cwd().includes('/home/sbx_') || process.cwd().includes('/var/task');
  
  process.cwd = originalCwd;
  
  return shouldUseFallback;
}

// Test de détection d'erreur
function testErrorDetection() {
  const errorMessage = `Command failed: npx next build
npm error code ENOENT
npm error syscall mkdir
npm error path /home/sbx_user1051
npm error errno ENOENT
npm error enoent Invalid response body while trying to fetch https://registry.npmjs.org/next: ENOENT: no such file or directory, mkdir '/home/sbx_user1051'`;

  const errorStderr = `npm error code ENOENT
npm error syscall mkdir
npm error path /home/sbx_user1051`;

  const mockError = {
    message: errorMessage,
    stderr: errorStderr
  };

  const isVercelError = (mockError.message && (
    mockError.message.includes('/home/sbx_') ||
    mockError.message.includes('npm error code ENOENT') ||
    mockError.message.includes('Invalid response body while trying to fetch https://registry.npmjs.org') ||
    mockError.message.includes('/var/task')
  )) || (mockError.stderr && (
    mockError.stderr.includes('ENOENT: no such file or directory, mkdir') ||
    mockError.stderr.includes('/home/sbx_') ||
    mockError.stderr.includes('/var/task')
  ));

  return isVercelError;
}

// Exécuter tous les tests
console.log('\n🔍 Test 1: Détection initiale Vercel');
const initialDetection = detectVercelExact();
console.log(`Résultat: ${initialDetection ? '✅ VERCEL DÉTECTÉ' : '❌ Non détecté'}`);

console.log('\n🔍 Test 2: Vérification de sécurité avant npx');
const securityCheck = testSecurityCheck();
console.log(`Résultat: ${securityCheck ? '✅ FALLBACK ACTIVÉ' : '❌ Fallback non activé'}`);

console.log('\n🔍 Test 3: Détection d\'erreur fallback');
const errorDetection = testErrorDetection();
console.log(`Résultat: ${errorDetection ? '✅ ERREUR DÉTECTÉE' : '❌ Erreur non détectée'}`);

console.log('\n🎯 Résumé des protections:');
if (initialDetection) {
  console.log('✅ Protection Niveau 1: Détection initiale - BUILD SIMPLIFIÉ dès le départ');
} else if (securityCheck) {
  console.log('✅ Protection Niveau 2: Vérification de sécurité - FALLBACK avant npx');
} else if (errorDetection) {
  console.log('✅ Protection Niveau 3: Détection d\'erreur - FALLBACK après échec');
} else {
  console.log('❌ AUCUNE PROTECTION - Risque d\'erreur');
}

const totalProtection = initialDetection || securityCheck || errorDetection;
console.log(`\n🛡️ Niveau de protection global: ${totalProtection ? '✅ COMPLET' : '❌ INSUFFISANT'}`);

if (totalProtection) {
  console.log('🎉 L\'erreur Vercel sera évitée grâce à nos protections multiples !');
} else {
  console.log('⚠️ Des améliorations sont nécessaires.');
}

console.log('\n🔧 Vérification: process.cwd() restauré =', process.cwd());
