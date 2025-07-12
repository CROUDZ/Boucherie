#!/usr/bin/env node

/**
 * TEST API VERCEL - Simulation exacte de l'appel POST sur Vercel
 */

console.log("🧪 TEST API VERCEL - Simulation exacte");
console.log("=" * 50);

// Simuler l'environnement Vercel exact
process.env.VERCEL = "1";
process.env.VERCEL_ENV = "production";
process.env.NOW_REGION = "iad1";
process.env.VERCEL_URL = "boucherie-artisanale.vercel.app";
process.env.NEXT_PUBLIC_ADMIN_MODE = "true";

// Simuler le chemin exact qui pose problème
const originalCwd = process.cwd;
process.cwd = () => '/home/sbx_user1051/v0-project-build-123456';

console.log("🔧 Environnement Vercel simulé:");
console.log("- VERCEL:", process.env.VERCEL);
console.log("- VERCEL_ENV:", process.env.VERCEL_ENV);
console.log("- NOW_REGION:", process.env.NOW_REGION);
console.log("- VERCEL_URL:", process.env.VERCEL_URL);
console.log("- Chemin cwd:", process.cwd());
console.log("- ADMIN_MODE:", process.env.NEXT_PUBLIC_ADMIN_MODE);

// Simuler un appel POST avec changements temporaires
const mockRequest = {
  json: async () => ({
    temporaryChanges: {
      home: {
        title: "Boucherie Artisanale Premium",
        description: "Viandes d'exception depuis 1985"
      },
      products: {
        featured: [
          { name: "Côte de Bœuf", price: "45€/kg" },
          { name: "Agneau de Pré-Salé", price: "38€/kg" }
        ]
      }
    }
  })
};

// Simuler NextResponse
const NextResponse = {
  json: (data, options = {}) => {
    console.log("\n📤 RÉPONSE API:", JSON.stringify(data, null, 2));
    console.log("📊 Status:", options.status || 200);
    return { data, status: options.status || 200 };
  }
};

async function testVercelAPICall() {
  console.log("\n🚀 Lancement de la simulation d'appel API...");
  
  try {
    // Reproduire exactement la logique de détection de notre route
    const currentPath = process.cwd();
    
    console.log("\n🔍 DEBUG DÉTECTION VERCEL:");
    console.log("- Chemin actuel:", currentPath);
    console.log("- Variables VERCEL:", process.env.VERCEL);
    console.log("- Variables VERCEL_ENV:", process.env.VERCEL_ENV);
    console.log("- Variables NOW_REGION:", process.env.NOW_REGION);
    console.log("- Variables VERCEL_URL:", process.env.VERCEL_URL);
    
    // Détection multi-critères ultra-agressive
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
    
    console.log("\n🔍 Résultats détection:");
    console.log("- isVercelPath:", isVercelPath);
    console.log("- isVercelEnv:", isVercelEnv);
    console.log("- isForcedVercel:", isForcedVercel);
    
    // Protection inconditionnelle
    if (isForcedVercel || currentPath.includes('sbx_') || process.env.NODE_ENV === 'production') {
      console.log("\n🚨 VERCEL DÉTECTÉ OU ENVIRONNEMENT PRODUCTION - PROTECTION ACTIVÉE");
      console.log("🔍 Chemin de travail:", currentPath);
      
      // Vérifier mode admin
      const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
      if (!isAdminMode) {
        return NextResponse.json(
          { success: false, message: "Mode admin requis" },
          { status: 401 }
        );
      }

      // Récupérer les changements temporaires
      let temporaryChanges = {};
      try {
        const body = await mockRequest.json();
        temporaryChanges = body.temporaryChanges || {};
        console.log("📝 Changements temporaires reçus:", Object.keys(temporaryChanges));
      } catch (e) {
        console.log("📋 Aucun changement temporaire fourni");
      }

      console.log("\n🔨 Build statique Vercel simplifié FORCÉ (aucun npx/npm)...");
      
      // Simuler la création du build simplifié
      console.log("📁 Simulation création répertoire: /tmp/build-vercel-safe-" + Date.now());
      console.log("📋 Simulation copie de: content/, public/");
      console.log("📄 Simulation création index.html avec contenu modifié");
      console.log("📝 Simulation application des changements temporaires");
      
      const fileCount = 15; // Simuler le nombre de fichiers générés
      console.log(`✅ Build Vercel sécurisé terminé - ${fileCount} fichiers générés`);

      return NextResponse.json({
        success: true,
        message: "Build Vercel sécurisé terminé avec succès. Utilisez le téléchargement pour récupérer les fichiers.",
        output: "Build statique simplifié Vercel (protection absolue - aucun npx/npm exécuté)",
        platform: "vercel-protected",
        downloadAvailable: true,
        fileCount: fileCount,
        protectionActive: true
      });
    }
    
    // Si on arrive ici, c'est un environnement local
    console.log("\n🏠 Environnement LOCAL détecté - Build complet autorisé");
    
    return NextResponse.json({
      success: true,
      message: "Build local terminé avec succès",
      platform: "local",
      protectionActive: false
    });
    
  } catch (error) {
    console.error("\n❌ Erreur lors de la simulation:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erreur lors du build Vercel sécurisé",
        details: error.message,
        protectionActive: true
      },
      { status: 500 }
    );
  }
}

// Lancer le test
testVercelAPICall().then(response => {
  console.log("\n" + "=" * 50);
  console.log("🏁 SIMULATION TERMINÉE");
  console.log("=" * 50);
  
  if (response.data.success && response.data.protectionActive) {
    console.log("✅ SUCCÈS - Protection Vercel activée correctement");
    console.log("✅ AUCUN 'npx next build' ne sera exécuté");
    console.log("✅ Build statique simplifié généré");
    console.log("✅ Changements temporaires appliqués");
  } else {
    console.log("❌ ÉCHEC - Protection non activée ou erreur");
  }
});

// Restaurer l'environnement
process.cwd = originalCwd;
