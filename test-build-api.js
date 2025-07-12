#!/usr/bin/env node

async function testBuildAPI() {
  console.log("🧪 Test de l'API de build...");
  
  try {
    // Test de l'API build
    console.log("📦 Lancement du build statique...");
    const buildResponse = await fetch("http://localhost:3000/api/build", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const buildResult = await buildResponse.json();
    console.log("📦 Résultat du build:", buildResult);

    if (!buildResponse.ok || !buildResult.success) {
      throw new Error(buildResult.message || "Erreur lors du build statique");
    }
    
    console.log("✅ Build statique terminé avec succès");

    // Test de l'API downloads
    console.log("📥 Test de téléchargement...");
    const downloadResponse = await fetch("http://localhost:3000/api/downloads", {
      method: "GET",
    });

    if (!downloadResponse.ok) {
      const contentType = downloadResponse.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const errorResult = await downloadResponse.json();
        throw new Error(errorResult.message || "Erreur lors du téléchargement");
      } else {
        throw new Error(`Erreur HTTP ${downloadResponse.status}: ${downloadResponse.statusText}`);
      }
    }

    console.log("✅ API de téléchargement fonctionne");
    console.log("📊 Taille de l'archive:", downloadResponse.headers.get('content-length'), "bytes");
    console.log("📁 Type de contenu:", downloadResponse.headers.get('content-type'));
    console.log("🏷️ Nom du fichier:", downloadResponse.headers.get('content-disposition'));
    
  } catch (error) {
    console.error("❌ Erreur:", error.message);
    process.exit(1);
  }
}

testBuildAPI();
