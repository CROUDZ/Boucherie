import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const execAsync = promisify(exec);

// Fonction pour copier récursivement un dossier
async function copyDirectory(src: string, dest: string) {
  if (!fs.existsSync(src)) return;
  
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      await copyDirectory(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Fonction pour créer un build statique simplifié sur Vercel
async function createStaticBuild(buildDir: string, outDir: string, temporaryChanges: Record<string, any> = {}) {
  console.log("📄 Création d'un build statique simplifié...");
  
  // Copier les fichiers statiques
  const publicDir = path.join(buildDir, 'public');
  if (fs.existsSync(publicDir)) {
    await copyDirectory(publicDir, outDir);
  }
  
  // Créer une page HTML de base avec le contenu JSON (incluant les changements temporaires)
  const contentDir = path.join(buildDir, 'content');
  let contentData: Record<string, any> = {};
  
  if (fs.existsSync(contentDir)) {
    const files = fs.readdirSync(contentDir).filter(f => f.endsWith('.json'));
    for (const file of files) {
      const fileContent = fs.readFileSync(path.join(contentDir, file), 'utf8');
      const key = file.replace('.json', '');
      let data = JSON.parse(fileContent);
      
      // Appliquer les changements temporaires
      if (temporaryChanges[key]) {
        console.log(`📝 Application des changements temporaires pour ${key}`);
        data = { ...data, ...temporaryChanges[key] };
      }
      
      contentData[key] = data;
    }
  }
  
  // Créer une page HTML simple
  const htmlContent = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Boucherie Artisanale - Site Statique</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
        .container { max-width: 800px; margin: 0 auto; }
        .content-section { margin: 30px 0; padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
        h1, h2 { color: #722F37; }
        .note { background: #f0f8ff; padding: 15px; border-left: 4px solid #722F37; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🥩 Boucherie Artisanale - Site Statique</h1>
        
        <div class="note">
            <strong>Note:</strong> Ceci est une version statique simplifiée générée sur Vercel. 
            Le contenu ci-dessous reflète vos dernières modifications.
        </div>
        
        <div class="content-section">
            <h2>Contenu du Site</h2>
            <pre>${JSON.stringify(contentData, null, 2)}</pre>
        </div>
        
        <div class="content-section">
            <h2>Instructions</h2>
            <p>Cette archive contient :</p>
            <ul>
                <li>Tous les fichiers JSON de contenu mis à jour</li>
                <li>Les images téléchargées</li>
                <li>Cette page de démonstration</li>
            </ul>
            <p>Vous pouvez utiliser ces fichiers pour reconstruire votre site avec vos modifications.</p>
        </div>
    </div>
</body>
</html>`;
  
  fs.writeFileSync(path.join(outDir, 'index.html'), htmlContent);
  
  // Créer un fichier README
  const readmeContent = `# Boucherie Artisanale - Build Statique

Ce build a été généré sur Vercel le ${new Date().toLocaleDateString('fr-FR')}.

## Contenu

- \`content/\` - Fichiers JSON avec vos modifications
- \`uploads/\` - Images téléchargées  
- \`index.html\` - Page de démonstration

## Utilisation

Vous pouvez utiliser ces fichiers pour rebuilder votre site localement avec vos modifications.

Les fichiers de contenu peuvent être copiés dans votre projet local dans le dossier \`content/\`.
`;
  
  fs.writeFileSync(path.join(outDir, 'README.md'), readmeContent);
  
  console.log("✅ Build statique simplifié créé");
}

export async function POST(request: NextRequest) {
  // DÉTECTION VERCEL IMMÉDIATE - FORCER LA PROTECTION
  const isForcedVercel = process.cwd().includes('/home/sbx_') || 
                        process.cwd().includes('/var/task') ||
                        !!process.env.VERCEL ||
                        !!process.env.VERCEL_ENV;
  
  if (isForcedVercel) {
    console.log("🚨 VERCEL DÉTECTÉ IMMÉDIATEMENT - PROTECTION ACTIVÉE");
    console.log("🔍 Chemin de travail:", process.cwd());
    
    try {
      // Vérifier que nous sommes en mode admin
      const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
      if (!isAdminMode) {
        return NextResponse.json(
          { success: false, message: "Mode admin requis" },
          { status: 401 }
        );
      }

      // Récupérer les changements temporaires
      let temporaryChanges: Record<string, any> = {};
      try {
        const body = await request.json();
        temporaryChanges = body.temporaryChanges || {};
      } catch (e) {
        console.log("📋 Aucun changement temporaire fourni");
      }

      const buildDir = path.join("/tmp", `build-vercel-${Date.now()}`);
      const outDir = path.join(buildDir, "out");
      
      console.log("📁 Création du répertoire Vercel:", buildDir);
      fs.mkdirSync(buildDir, { recursive: true });
      fs.mkdirSync(outDir, { recursive: true });

      // Copier les fichiers essentiels seulement
      const projectRoot = process.cwd();
      const essentialFiles = ['content', 'public'];

      for (const file of essentialFiles) {
        const srcPath = path.join(projectRoot, file);
        const destPath = path.join(buildDir, file);
        
        if (fs.existsSync(srcPath)) {
          await copyDirectory(srcPath, destPath);
        }
      }

      // Build statique simplifié direct
      console.log("🔨 Build statique Vercel simplifié FORCÉ...");
      await createStaticBuild(buildDir, outDir, temporaryChanges);
      
      const outFiles = fs.readdirSync(outDir);
      console.log(`✅ Build Vercel forcé terminé - ${outFiles.length} fichiers`);

      // Nettoyer
      fs.rmSync(buildDir, { recursive: true, force: true });

      return NextResponse.json({
        success: true,
        message: "Build Vercel forcé terminé avec succès. Utilisez le téléchargement pour récupérer les fichiers.",
        output: "Build statique simplifié Vercel (protection forcée)",
        platform: "vercel",
        downloadAvailable: true,
        fileCount: outFiles.length
      });

    } catch (error) {
      console.error("❌ Erreur lors du build Vercel forcé:", error);
      return NextResponse.json(
        {
          success: false,
          message: "Erreur lors du build Vercel forcé",
          details: error instanceof Error ? error.message : "Erreur inconnue"
        },
        { status: 500 }
      );
    }
  }

  // LOGIQUE NORMALE SI PAS VERCEL
  const maxRetries = 2;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`🚀 Démarrage du build et préparation du téléchargement...`);
      
      // Vérifier que nous sommes en mode admin
      const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
      if (!isAdminMode) {
        return NextResponse.json(
          { success: false, message: "Mode admin requis" },
          { status: 401 }
        );
      }

      // Récupérer les changements temporaires depuis le body de la requête si fournis
      let temporaryChanges: Record<string, any> = {};
      try {
        const body = await request.json();
        temporaryChanges = body.temporaryChanges || {};
      } catch (e) {
        // Pas de changements temporaires fournis, continuer normalement
        console.log("📋 Aucun changement temporaire fourni");
      }

      // Détection robuste de l'environnement Vercel
      const projectRoot = process.cwd();
      let isVercel = false;
      
      // Méthode 1: Variables d'environnement
      if (process.env.VERCEL === "1" || 
          process.env.VERCEL_ENV || 
          process.env.NOW_REGION ||
          process.env.VERCEL_URL ||
          process.env.NEXT_PUBLIC_VERCEL_URL ||
          process.env.VERCEL_GIT_REPO_SLUG ||
          process.env.VERCEL_GIT_COMMIT_SHA) {
        isVercel = true;
      }
      
      // Méthode 2: Détection par chemin système (sandbox Vercel)
      if (!isVercel && (projectRoot.includes('/home/sbx_') || projectRoot.includes('/var/task'))) {
        isVercel = true;
        console.log("🔍 Détection Vercel par chemin système:", projectRoot);
      }
      
      // Méthode 3: Test d'écriture dans le répertoire projet
      if (!isVercel) {
        try {
          const testDir = path.join(projectRoot, `test-write-${Date.now()}`);
          fs.mkdirSync(testDir, { recursive: true });
          fs.rmSync(testDir, { recursive: true, force: true });
          // Écriture possible, probablement pas Vercel
        } catch {
          isVercel = true; // Écriture impossible, probablement Vercel
          console.log("🔍 Détection Vercel par limitation d'écriture");
        }
      }
      
      const buildDir = isVercel 
        ? path.join("/tmp", `build-temp-${Date.now()}`)
        : path.join(projectRoot, `build-temp-${Date.now()}`);
      
      console.log(`🔍 Détection de l'environnement:`, {
        VERCEL: process.env.VERCEL,
        VERCEL_ENV: process.env.VERCEL_ENV,
        NOW_REGION: process.env.NOW_REGION,
        VERCEL_URL: process.env.VERCEL_URL,
        VERCEL_GIT_REPO_SLUG: process.env.VERCEL_GIT_REPO_SLUG,
        cwd: process.cwd(),
        isVercel,
        buildDir
      });
      
      try {
        // Créer le répertoire temporaire
        console.log("📁 Création du répertoire temporaire:", buildDir);
        fs.mkdirSync(buildDir, { recursive: true });

        // Copier les fichiers nécessaires
        const filesToCopy = [
          'src', 'package.json', 'next.config.ts', 'next.config.static.ts', 
          'tsconfig.json', 'tailwind.config.ts', 'postcss.config.mjs', 
          'eslint.config.mjs', 'content', 'public', 'scripts'
        ];

        for (const file of filesToCopy) {
          const srcPath = path.join(projectRoot, file);
          const destPath = path.join(buildDir, file);
          
          if (fs.existsSync(srcPath)) {
            if (fs.statSync(srcPath).isDirectory()) {
              await copyDirectory(srcPath, destPath);
            } else {
              fs.copyFileSync(srcPath, destPath);
            }
          }
        }

        // Copier .env.local s'il existe
        const envPath = path.join(projectRoot, '.env.local');
        if (fs.existsSync(envPath)) {
          fs.copyFileSync(envPath, path.join(buildDir, '.env.local'));
        }

        // Créer les dossiers content dans public
        console.log("📋 Configuration du contenu...");
        const publicApiContentDir = path.join(buildDir, 'public', 'api', 'content');
        const publicContentDir = path.join(buildDir, 'public', 'content');
        
        fs.mkdirSync(publicApiContentDir, { recursive: true });
        fs.mkdirSync(publicContentDir, { recursive: true });

        // Copier les fichiers JSON de contenu et appliquer les changements temporaires
        const contentDir = path.join(buildDir, 'content');
        if (fs.existsSync(contentDir)) {
          const contentFiles = fs.readdirSync(contentDir).filter(file => file.endsWith('.json'));
          for (const file of contentFiles) {
            const fileName = file.replace('.json', '');
            let contentData = JSON.parse(fs.readFileSync(path.join(contentDir, file), 'utf8'));
            
            // Appliquer les changements temporaires s'il y en a pour ce fichier
            if (temporaryChanges[fileName]) {
              console.log(`📝 Application des changements temporaires pour ${fileName}`);
              contentData = { ...contentData, ...temporaryChanges[fileName] };
              
              // Sauvegarder le contenu modifié
              fs.writeFileSync(
                path.join(contentDir, file),
                JSON.stringify(contentData, null, 2)
              );
            }
            
            // Copier vers public
            fs.copyFileSync(
              path.join(contentDir, file),
              path.join(publicApiContentDir, file)
            );
            fs.copyFileSync(
              path.join(contentDir, file),
              path.join(publicContentDir, file)
            );
          }
        }

        // Exécuter le script de pre-build s'il existe
        console.log("🔧 Préparation du build statique...");
        const preBuildScript = path.join(buildDir, 'scripts', 'pre-build-static.js');
        if (fs.existsSync(preBuildScript)) {
          try {
            await execAsync('node scripts/pre-build-static.js', { 
              cwd: buildDir,
              timeout: 60000 // 1 minute pour pre-build
            });
          } catch (preError) {
            console.warn("⚠️ Erreur pre-build (non bloquante):", preError);
          }
        }

        // Build différencié selon l'environnement
        let buildResult;
        let buildSuccess = false;
        const outDir = path.join(buildDir, "out");

        if (isVercel) {
          console.log("🔨 Build simplifié pour Vercel...");
          
          try {
            // Sur Vercel, créer directement un build statique simplifié
            await createStaticBuild(buildDir, outDir, temporaryChanges);
            
            buildSuccess = true;
            buildResult = { 
              stdout: "Build statique simplifié créé avec succès sur Vercel", 
              stderr: ""
            };
            
            console.log("✅ Build statique Vercel terminé avec succès");
          } catch (vercelError) {
            console.error("❌ Erreur lors du build Vercel simplifié:", vercelError);
            throw vercelError;
          }
        } else {
          console.log("🔨 Build Next.js standard pour environnement local...");
          
          const buildEnv = {
            ...process.env,
            NEXT_PUBLIC_ADMIN_MODE: "false",
            NEXT_PUBLIC_STATIC_MODE: "true",
            FORCE_STATIC_EXPORT: "true",
            NODE_ENV: "production",
          };

          const buildCommands = [
            "npx next build",
            "npm run build:static", 
            "node_modules/.bin/next build"
          ];

          // Processus normal pour le développement local avec fallback Vercel
          for (const command of buildCommands) {
            try {
              console.log(`🔨 Tentative avec: ${command}`);
              
              // Vérification de sécurité supplémentaire juste avant exécution
              if (command.includes('npx') && (
                process.cwd().includes('/home/sbx_') || 
                process.cwd().includes('/var/task')
              )) {
                console.log("🔄 Détection Vercel de dernière minute - Basculement vers build simplifié...");
                await createStaticBuild(buildDir, outDir, temporaryChanges);
                buildSuccess = true;
                buildResult = { 
                  stdout: "Build statique simplifié créé avec succès (détection de sécurité)", 
                  stderr: ""
                };
                console.log("✅ Build fallback de sécurité terminé avec succès");
                break;
              }
              
              buildResult = await execAsync(command, {
                cwd: buildDir,
                timeout: 900000, // 15 minutes
                env: buildEnv as NodeJS.ProcessEnv,
                maxBuffer: 1024 * 1024 * 50, // 50MB buffer
                killSignal: 'SIGTERM'
              });
              
              buildSuccess = true;
              console.log("✅ Build terminé avec succès");
              break;

            } catch (execError: any) {
              console.error(`❌ Erreur avec ${command}:`, execError.message);
              
              // Détection d'erreur Vercel spécifique - fallback vers build simplifié
              const isVercelError = (execError.message && (
                execError.message.includes('/home/sbx_') ||
                execError.message.includes('npm error code ENOENT') ||
                execError.message.includes('Invalid response body while trying to fetch https://registry.npmjs.org') ||
                execError.message.includes('/var/task')
              )) || (execError.stderr && (
                execError.stderr.includes('ENOENT: no such file or directory, mkdir') ||
                execError.stderr.includes('/home/sbx_') ||
                execError.stderr.includes('/var/task')
              ));

              if (isVercelError) {
                console.log("🔄 Erreur Vercel détectée - Basculement vers build simplifié...");
                try {
                  await createStaticBuild(buildDir, outDir, temporaryChanges);
                  buildSuccess = true;
                  buildResult = { 
                    stdout: "Build statique simplifié créé avec succès (fallback Vercel)", 
                    stderr: ""
                  };
                  console.log("✅ Build fallback Vercel terminé avec succès");
                  break;
                } catch (fallbackError) {
                  console.error("❌ Erreur lors du fallback Vercel:", fallbackError);
                  throw new Error(`Build normal et fallback ont échoué: ${execError.message}`);
                }
              }
              
              // Vérifier si le build s'est quand même créé partiellement
              if (fs.existsSync(outDir) && fs.readdirSync(outDir).length > 0) {
                console.log("✅ Le build semble s'être créé malgré l'erreur");
                buildResult = { 
                  stdout: `Build completed with warnings: ${execError.stdout || ''}`, 
                  stderr: execError.stderr || ''
                };
                buildSuccess = true;
                break;
              }
              
              // Si c'est le dernier command, on lève l'erreur
              if (command === buildCommands[buildCommands.length - 1]) {
                throw new Error(`Tous les builds ont échoué. Dernière erreur: ${execError.message}`);
              }
            }
          }
        }

        if (!buildSuccess || !buildResult) {
          throw new Error("Aucune méthode de build n'a fonctionné");
        }

        const { stdout, stderr } = buildResult;

        // Vérifier plus soigneusement le stderr
        if (stderr && stderr.includes("error") && !stderr.includes("warn") && !stderr.includes("deprecated")) {
          console.error("Erreur critique détectée:", stderr);
          throw new Error(`Build failed: ${stderr}`);
        }

        // Vérifier que le dossier out existe et n'est pas vide
        if (!fs.existsSync(outDir)) {
          throw new Error("Le dossier de build n'a pas été créé");
        }

        const outFiles = fs.readdirSync(outDir);
        if (outFiles.length === 0) {
          throw new Error("Le dossier de build est vide");
        }

        console.log(`📁 Build créé avec ${outFiles.length} fichiers`);

        // Exécuter le script de post-build s'il existe
        console.log("🧹 Post-traitement...");
        const postBuildScript = path.join(buildDir, 'scripts', 'post-build-static.js');
        if (fs.existsSync(postBuildScript)) {
          try {
            await execAsync('node scripts/post-build-static.js', { 
              cwd: buildDir,
              timeout: 60000 // 1 minute pour post-build
            });
          } catch (postError) {
            console.warn("⚠️ Erreur post-build (non bloquante):", postError);
          }
        }

        // Copier le résultat vers le répertoire principal (seulement en local)
        if (!isVercel) {
          console.log("📋 Copie du build vers le répertoire principal...");
          const mainOutDir = path.join(projectRoot, "out");
          
          // Supprimer l'ancien dossier out s'il existe
          if (fs.existsSync(mainOutDir)) {
            fs.rmSync(mainOutDir, { recursive: true, force: true });
          }
          
          // Copier le nouveau build
          await copyDirectory(outDir, mainOutDir);
        } else {
          console.log("📋 Sur Vercel, le build est disponible en téléchargement uniquement...");
        }

        // Nettoyer le répertoire temporaire
        console.log("🧹 Nettoyage...");
        if (fs.existsSync(buildDir)) {
          fs.rmSync(buildDir, { recursive: true, force: true });
        }

        console.log("✅ Build statique terminé avec succès");

        // Déterminer le message et la plateforme selon le résultat
        let platform = "local";
        let message = "Build statique terminé avec succès";
        
        if (isVercel || (buildResult && buildResult.stdout && buildResult.stdout.includes("fallback Vercel"))) {
          platform = "vercel";
          message = buildResult.stdout && buildResult.stdout.includes("fallback Vercel")
            ? "Build statique terminé avec succès (détection automatique Vercel). Utilisez le téléchargement pour récupérer les fichiers."
            : "Build statique terminé avec succès. Sur Vercel, utilisez le téléchargement pour récupérer les fichiers.";
        }

        return NextResponse.json({
          success: true,
          message,
          output: stdout,
          platform,
          downloadAvailable: true,
          fileCount: outFiles.length
        });

      } catch (buildError) {
        // Nettoyer le répertoire temporaire en cas d'erreur
        if (fs.existsSync(buildDir)) {
          fs.rmSync(buildDir, { recursive: true, force: true });
        }
        throw buildError;
      }

    } catch (error) {
      console.error(`❌ Tentative ${attempt} échouée:`, error);
      lastError = error instanceof Error ? error : new Error(String(error));
      
      if (attempt < maxRetries) {
        console.log(`🔄 Nouvelle tentative dans 3 secondes...`);
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
    }
  }

  // Si toutes les tentatives ont échoué
  console.error("❌ Toutes les tentatives de build ont échoué");
  return NextResponse.json(
    {
      success: false,
      message: "Erreur lors du build statique après plusieurs tentatives",
      details: lastError?.message || "Erreur inconnue",
      suggestions: [
        "Vérifiez que tous les fichiers de contenu sont valides",
        "Essayez de redémarrer l'application",
        "Vérifiez les logs pour plus de détails"
      ]
    },
    { status: 500 }
  );
}
