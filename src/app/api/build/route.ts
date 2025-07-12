import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

// Fonction simplifiée pour copier un dossier
async function copyDir(src: string, dest: string) {
  if (!fs.existsSync(src)) return;
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Build statique simplifié
async function createSimpleBuild(buildDir: string, outDir: string, changes: any = {}) {
  console.log("📄 Build statique simplifié...");
  
  const publicDir = path.join(buildDir, 'public');
  if (fs.existsSync(publicDir)) {
    await copyDir(publicDir, outDir);
  }
  
  const contentDir = path.join(buildDir, 'content');
  let contentData: any = {};
  
  if (fs.existsSync(contentDir)) {
    const files = fs.readdirSync(contentDir).filter(f => f.endsWith('.json'));
    for (const file of files) {
      const key = file.replace('.json', '');
      let data = JSON.parse(fs.readFileSync(path.join(contentDir, file), 'utf8'));
      
      if (changes[key]) {
        console.log(`📝 Changements: ${key}`);
        data = { ...data, ...changes[key] };
      }
      contentData[key] = data;
    }
  }
  
  const html = `<!DOCTYPE html>
<html><head><title>Boucherie - Build Statique</title></head>
<body><h1>Build Statique Vercel</h1><pre>${JSON.stringify(contentData, null, 2)}</pre></body>
</html>`;
  
  fs.writeFileSync(path.join(outDir, 'index.html'), html);
  fs.writeFileSync(path.join(outDir, 'README.md'), `# Build ${new Date().toISOString()}`);
  
  console.log("✅ Build créé");
}

export async function POST(request: NextRequest) {
  // 🚨 PROTECTION ABSOLUE IMMÉDIATE V5.0 - CRITIQUE - 2025-07-12-20:30 🚨
  console.log("🚨🚨🚨 API BUILD V5.0 CRITIQUE - PROTECTION TOTALE 🚨🚨🚨");
  console.log("🚨 DEPLOY CRITIQUE TIMESTAMP:", new Date().toISOString());
  console.log("🚨 PWD:", process.cwd());
  console.log("🚨 HOME:", process.env.HOME || 'N/A');
  console.log("🚨 USER:", process.env.USER || 'N/A');
  
  // PROTECTION SIMPLE ET ABSOLUE : TOUT SAUF DÉVELOPPEMENT LOCAL
  const isLocal = process.cwd().includes('giovanni') && process.cwd().includes('Bureau');
  
  console.log("🔍 isLocal:", isLocal);
  
  if (!isLocal) {
    // PROTECTION ACTIVÉE - VERCEL DÉTECTÉ
    console.log("🚨 VERCEL/PRODUCTION DÉTECTÉ - PROTECTION ACTIVÉE");
    console.log("🔒 AUCUN NPX AUTORISÉ - BUILD SIMPLIFIÉ FORCÉ");
    
    try {
      if (process.env.NEXT_PUBLIC_ADMIN_MODE !== "true") {
        return NextResponse.json({ success: false, message: "Admin requis" }, { status: 401 });
      }

      let changes = {};
      try {
        const body = await request.json();
        changes = body.temporaryChanges || {};
      } catch (e) {
        console.log("Pas de changements");
      }

      const buildDir = path.join("/tmp", `build-${Date.now()}`);
      const outDir = path.join(buildDir, "out");
      
      fs.mkdirSync(buildDir, { recursive: true });
      fs.mkdirSync(outDir, { recursive: true });

      // Copier les essentiels
      const root = process.cwd();
      for (const dir of ['content', 'public']) {
        const srcPath = path.join(root, dir);
        const destPath = path.join(buildDir, dir);
        if (fs.existsSync(srcPath)) {
          await copyDir(srcPath, destPath);
        }
      }

      await createSimpleBuild(buildDir, outDir, changes);
      
      const files = fs.readdirSync(outDir);
      fs.rmSync(buildDir, { recursive: true, force: true });

      console.log(`✅ SUCCÈS VERCEL - ${files.length} fichiers`);

      return NextResponse.json({
        success: true,
        message: "✅ Build Vercel sécurisé terminé",
        output: "Build statique simplifié (V5.0 - CRITIQUE - Aucun NPX)",
        platform: "vercel-secure",
        downloadAvailable: true,
        fileCount: files.length,
        version: "5.0-CRITIQUE"
      });

    } catch (error) {
      console.error("❌ Erreur:", error);
      return NextResponse.json({
        success: false,
        message: "Erreur build sécurisé",
        details: error instanceof Error ? error.message : "Erreur",
        version: "5.0-CRITIQUE"
      }, { status: 500 });
    }
  }

  // LOCAL SEULEMENT - Next.js complet autorisé
  console.log("🏠 LOCAL DÉTECTÉ - Next.js autorisé");
  
  return NextResponse.json({
    success: false,
    message: "Build local non implémenté dans cette version simplifiée",
    platform: "local"
  });
}
console.log('🚨 DEPLOY CRITIQUE V5.0 - sam. 12 juil. 2025 20:30:00 CEST 🚨');
// FORCE VERCEL CACHE BUST - PROTECTION CRITIQUE ACTIVE
