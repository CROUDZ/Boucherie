#!/usr/bin/env node

/**
 * Test de détection Vercel par chemin système
 */

console.log('🧪 Test de détection Vercel par chemin...');

// Simuler différents environnements en modifiant process.cwd temporairement
const originalCwd = process.cwd;

const testCases = [
  {
    path: '/home/sbx_user1051',
    description: 'Sandbox Vercel typique',
    expectedVercel: true
  },
  {
    path: '/var/task',
    description: 'AWS Lambda (Vercel)',
    expectedVercel: true
  },
  {
    path: '/home/user/project',
    description: 'Environnement local',
    expectedVercel: false
  }
];

function simulateDetection(mockPath) {
  // Mock temporaire de process.cwd
  process.cwd = () => mockPath;
  
  // Logique de détection (copie de notre API)
  const projectRoot = process.cwd();
  let isVercel = false;
  
  // Méthode 1: Variables d'environnement (aucune dans ce test)
  if (process.env.VERCEL === "1") {
    isVercel = true;
  }
  
  // Méthode 2: Détection par chemin système
  if (!isVercel && (projectRoot.includes('/home/sbx_') || projectRoot.includes('/var/task'))) {
    isVercel = true;
    console.log(`🔍 Détection Vercel par chemin système: ${projectRoot}`);
  }
  
  // Restaurer process.cwd
  process.cwd = originalCwd;
  
  return isVercel;
}

// Test de chaque cas
console.log('🔍 Tests de détection par chemin:');
testCases.forEach((test, index) => {
  const result = simulateDetection(test.path);
  const success = result === test.expectedVercel;
  console.log(`Test ${index + 1}: ${success ? '✅' : '❌'} ${test.description}`);
  console.log(`  Chemin: ${test.path}`);
  console.log(`  Attendu: ${test.expectedVercel}, Obtenu: ${result}`);
  if (!success) {
    console.log(`  ⚠️ ÉCHEC: La détection n'a pas fonctionné comme attendu`);
  }
  console.log('');
});

// Test spécial: simulation de l'erreur Vercel exacte
console.log('🔍 Test de détection d\'erreur Vercel:');
const errorMessage = `Command failed: npx next build
npm error code ENOENT
npm error syscall mkdir
npm error path /home/sbx_user1051
npm error errno ENOENT
npm error enoent Invalid response body while trying to fetch https://registry.npmjs.org/next: ENOENT: no such file or directory, mkdir '/home/sbx_user1051'`;

const isVercelError = (errorMessage.includes('/home/sbx_') ||
  errorMessage.includes('npm error code ENOENT') ||
  errorMessage.includes('Invalid response body while trying to fetch https://registry.npmjs.org') ||
  errorMessage.includes('/var/task'));

console.log(`Détection d'erreur Vercel: ${isVercelError ? '✅ DÉTECTÉE' : '❌ NON DÉTECTÉE'}`);

if (isVercelError) {
  console.log('✅ L\'erreur serait correctement détectée et le fallback activé');
} else {
  console.log('❌ L\'erreur ne serait pas détectée - risque de loop d\'erreur');
}

console.log('\n🎯 Tests terminés !');

// Vérifier que process.cwd est bien restauré
console.log(`🔧 Vérification: process.cwd() = ${process.cwd()}`);

module.exports = { simulateDetection };
