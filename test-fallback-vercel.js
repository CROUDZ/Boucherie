#!/usr/bin/env node

/**
 * Test du fallback Vercel - simulation d'erreur npm
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 Test du fallback détection Vercel...');

// Test des patterns de détection d'erreur Vercel
const testErrors = [
  {
    message: "Command failed: npx next build\nnpm error code ENOENT\nnpm error syscall mkdir\nnpm error path /home/sbx_user1051",
    description: "Erreur typique Vercel sandbox"
  },
  {
    message: "Invalid response body while trying to fetch https://registry.npmjs.org/next",
    description: "Erreur réseau npm sur Vercel"
  },
  {
    stderr: "ENOENT: no such file or directory, mkdir '/home/sbx_user1051/.npm'",
    description: "Erreur mkdir via stderr"
  },
  {
    message: "Command failed in /var/task",
    description: "Erreur AWS Lambda (Vercel)"
  }
];

function testVercelErrorDetection(errorObj) {
  const isVercelError = errorObj.message && (
    errorObj.message.includes('/home/sbx_') ||
    errorObj.message.includes('npm error code ENOENT') ||
    errorObj.message.includes('Invalid response body while trying to fetch https://registry.npmjs.org') ||
    errorObj.message.includes('/var/task') ||
    errorObj.stderr?.includes('ENOENT: no such file or directory, mkdir')
  );
  
  return isVercelError;
}

console.log('🔍 Test des patterns de détection d\'erreur Vercel:');
testErrors.forEach((error, index) => {
  const isDetected = testVercelErrorDetection(error);
  console.log(`Test ${index + 1}: ${isDetected ? '✅' : '❌'} ${error.description}`);
  if (!isDetected) {
    console.log(`  ⚠️ Erreur non détectée:`, error);
  }
});

// Test de la détection d'environnement améliorée
console.log('\n🔍 Test de détection d\'environnement Vercel:');

const environmentTests = [
  { env: { VERCEL: '1' }, expected: true, desc: 'VERCEL=1' },
  { env: { VERCEL_ENV: 'production' }, expected: true, desc: 'VERCEL_ENV=production' },
  { env: { VERCEL_URL: 'myapp.vercel.app' }, expected: true, desc: 'VERCEL_URL présent' },
  { env: { VERCEL_GIT_REPO_SLUG: 'my-repo' }, expected: true, desc: 'VERCEL_GIT_REPO_SLUG présent' },
  { env: {}, expected: false, desc: 'Aucune variable Vercel' }
];

// Simuler la fonction de détection
function detectVercel(env, cwd = '/home/user/project') {
  // Sauvegarder les variables d'origine
  const originalEnv = { ...process.env };
  
  // Appliquer l'environnement de test
  Object.keys(env).forEach(key => process.env[key] = env[key]);
  
  const isVercel = !!(
    process.env.VERCEL === "1" || 
    process.env.VERCEL_ENV || 
    process.env.NOW_REGION ||
    process.env.VERCEL_URL ||
    process.env.NEXT_PUBLIC_VERCEL_URL ||
    // Détection par le chemin système (sandbox Vercel)
    cwd.includes('/home/sbx_') ||
    cwd.includes('/var/task') ||
    // Détection par la présence de variables Vercel spécifiques
    process.env.VERCEL_GIT_REPO_SLUG ||
    process.env.VERCEL_GIT_COMMIT_SHA
  );
  
  // Restaurer l'environnement
  Object.keys(originalEnv).forEach(key => process.env[key] = originalEnv[key]);
  Object.keys(env).forEach(key => {
    if (!(key in originalEnv)) {
      delete process.env[key];
    }
  });
  
  return isVercel;
}

environmentTests.forEach((test, index) => {
  const result = detectVercel(test.env);
  const success = result === test.expected;
  console.log(`Test ${index + 1}: ${success ? '✅' : '❌'} ${test.desc} - Attendu: ${test.expected}, Obtenu: ${result}`);
});

// Test spécial pour les chemins Vercel
console.log('\n🔍 Test de détection par chemin système:');
const pathTests = [
  { cwd: '/home/sbx_user1051', expected: true, desc: 'Chemin sandbox Vercel' },
  { cwd: '/var/task', expected: true, desc: 'Chemin AWS Lambda' },
  { cwd: '/home/user/project', expected: false, desc: 'Chemin local standard' },
  { cwd: '/Users/dev/myapp', expected: false, desc: 'Chemin macOS local' }
];

pathTests.forEach((test, index) => {
  const result = detectVercel({}, test.cwd);
  const success = result === test.expected;
  console.log(`Test ${index + 1}: ${success ? '✅' : '❌'} ${test.desc} - Attendu: ${test.expected}, Obtenu: ${result}`);
});

console.log('\n🎯 Tests terminés !');
