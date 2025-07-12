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

export async function POST(request: NextRequest) {
  const maxRetries = 2;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`🚀 Démarrage du build statique (tentative ${attempt}/${maxRetries})...`);
      
      // Vérifier que nous sommes en mode admin
      const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
      if (!isAdminMode) {
        return NextResponse.json(
          { success: false, message: "Mode admin requis" },
          { status: 401 }
        );
      }

      // Sur Vercel, nous devons utiliser le répertoire /tmp qui est accessible en écriture
      const isVercel = process.env.VERCEL === "1";
      const projectRoot = process.cwd();
      const buildDir = isVercel 
        ? path.join("/tmp", `build-temp-${Date.now()}`)
        : path.join(projectRoot, `build-temp-${Date.now()}`);
      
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

        // Copier les fichiers JSON de contenu
        const contentDir = path.join(buildDir, 'content');
        if (fs.existsSync(contentDir)) {
          const contentFiles = fs.readdirSync(contentDir).filter(file => file.endsWith('.json'));
          for (const file of contentFiles) {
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

        // Lancer le build Next.js en mode statique avec gestion robuste
        console.log("🔨 Build Next.js en cours...");
        const buildEnv = {
          ...process.env,
          NEXT_PUBLIC_ADMIN_MODE: "false",
          NEXT_PUBLIC_STATIC_MODE: "true",
          FORCE_STATIC_EXPORT: "true",
          NODE_ENV: "production"
        };

        let buildResult;
        let buildSuccess = false;

        // Essayer plusieurs approches pour le build
        const buildCommands = [
          "npx next build",
          "npm run build:static",
          "node_modules/.bin/next build"
        ];

        for (const command of buildCommands) {
          try {
            console.log(`🔨 Tentative avec: ${command}`);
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
            
            // Vérifier si le build s'est quand même créé partiellement
            const outDir = path.join(buildDir, "out");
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
        const outDir = path.join(buildDir, "out");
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

        const message = isVercel 
          ? "Build statique terminé avec succès. Sur Vercel, utilisez le téléchargement pour récupérer les fichiers."
          : "Build statique terminé avec succès";

        return NextResponse.json({
          success: true,
          message,
          output: stdout,
          platform: isVercel ? "vercel" : "local",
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
