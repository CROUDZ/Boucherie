import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import archiver from "archiver";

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

// Fonction pour créer un ZIP
function createZip(sourceDir: string, outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(outputPath);
    const archive = archiver('zip', {
      zlib: { level: 9 }
    });

    output.on('close', () => {
      console.log(`📦 Archive créée: ${archive.pointer()} bytes`);
      resolve();
    });

    archive.on('error', (err) => {
      reject(err);
    });

    archive.pipe(output);
    archive.directory(sourceDir, false);
    archive.finalize();
  });
}

// Build statique complet pour Vercel (sans NPX mais avec vraie structure Next.js)
async function createProductionBuild(buildDir: string, outDir: string) {
  console.log("📄 Build statique production pour Vercel...");
  
  // 1. Copier tout le dossier public vers out/
  const publicDir = path.join(buildDir, 'public');
  if (fs.existsSync(publicDir)) {
    await copyDirectory(publicDir, outDir);
    console.log("✅ Fichiers publics copiés");
  }
  
  // 2. Lire le contenu JSON
  const contentDir = path.join(buildDir, 'content');
  let contentData: any = {};
  
  if (fs.existsSync(contentDir)) {
    const files = fs.readdirSync(contentDir).filter(f => f.endsWith('.json'));
    for (const file of files) {
      const key = file.replace('.json', '');
      let data = JSON.parse(fs.readFileSync(path.join(contentDir, file), 'utf8'));
      contentData[key] = data;
    }
    console.log("✅ Contenu JSON chargé");
  }

  // 3. Créer la structure Next.js (_next, etc.)
  const nextDir = path.join(outDir, '_next');
  fs.mkdirSync(nextDir, { recursive: true });
  fs.mkdirSync(path.join(nextDir, 'static'), { recursive: true });

  // 4. Générer les pages avec le contenu réel
  const homeContent = contentData.home || {};
  const productsContent = contentData.products || {};
  const aboutContent = contentData.about || {};
  const contactContent = contentData.contact || {};

  // CSS global intégré
  const globalCSS = `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
      line-height: 1.6; 
      color: #333; 
      background: #fff;
    }
    .container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }
    
    /* Header */
    header { 
      background: #8B0000; 
      color: white; 
      padding: 1rem 0; 
      position: sticky; 
      top: 0; 
      z-index: 100;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    .header-content { 
      display: flex; 
      justify-content: space-between; 
      align-items: center; 
      flex-wrap: wrap;
    }
    .logo { 
      font-size: 1.8rem; 
      font-weight: bold; 
      text-decoration: none;
      color: white;
    }
    nav ul { 
      display: flex; 
      list-style: none; 
      gap: 2rem; 
      margin: 0;
    }
    nav a { 
      color: white; 
      text-decoration: none; 
      font-weight: 500; 
      transition: all 0.3s;
    }
    nav a:hover { 
      text-decoration: underline; 
      color: #ffcccc;
    }
    
    /* Hero */
    .hero { 
      background: linear-gradient(rgba(139,0,0,0.8), rgba(139,0,0,0.8)), url('/uploads/1752334519227-resized_header.jpg'); 
      background-size: cover; 
      background-position: center; 
      color: white; 
      padding: 4rem 0; 
      text-align: center; 
    }
    .hero h1 { 
      font-size: 3.5rem; 
      margin-bottom: 1rem; 
      text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
    }
    .hero p { 
      font-size: 1.3rem; 
      margin-bottom: 2rem; 
    }
    
    /* Buttons */
    .btn { 
      display: inline-block; 
      background: #8B0000; 
      color: white; 
      padding: 15px 30px; 
      text-decoration: none; 
      border-radius: 8px; 
      font-weight: bold; 
      transition: all 0.3s;
      border: none;
      cursor: pointer;
    }
    .btn:hover { 
      background: #660000; 
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(139,0,0,0.3);
    }
    
    /* Sections */
    .section { 
      padding: 4rem 0; 
    }
    .section:nth-child(even) {
      background: #f8f9fa;
    }
    
    /* Grid */
    .grid { 
      display: grid; 
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); 
      gap: 2rem; 
      margin-top: 2rem; 
    }
    
    /* Cards */
    .card { 
      background: white; 
      border-radius: 12px; 
      padding: 1.5rem; 
      box-shadow: 0 4px 20px rgba(0,0,0,0.1); 
      transition: all 0.3s;
    }
    .card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 30px rgba(0,0,0,0.15);
    }
    .card h3 { 
      color: #8B0000; 
      margin-bottom: 1rem; 
      font-size: 1.3rem;
    }
    .card p {
      margin-bottom: 0.5rem;
    }
    .price {
      font-weight: bold;
      color: #8B0000;
      font-size: 1.1rem;
    }
    
    /* Typography */
    .text-center { text-align: center; }
    h1, h2 { 
      color: #8B0000; 
      margin-bottom: 1rem; 
    }
    h2 { 
      font-size: 2.5rem; 
      text-align: center;
    }
    
    /* Footer */
    footer { 
      background: #333; 
      color: white; 
      padding: 3rem 0; 
      text-align: center; 
    }
    footer p {
      margin-bottom: 0.5rem;
    }
    
    /* Contact Info */
    .contact-info { 
      background: #f8f9fa; 
      padding: 2rem; 
      border-radius: 12px; 
      margin-bottom: 2rem; 
      border-left: 4px solid #8B0000;
    }
    .info-item { 
      margin-bottom: 1rem; 
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .info-item strong { 
      color: #8B0000; 
      min-width: 120px;
    }
    
    /* Responsive */
    @media (max-width: 768px) {
      .header-content { flex-direction: column; gap: 1rem; }
      nav ul { gap: 1rem; }
      .hero h1 { font-size: 2.5rem; }
      .hero { padding: 2rem 0; }
      .section { padding: 2rem 0; }
      .grid { grid-template-columns: 1fr; }
      h2 { font-size: 2rem; }
    }
  `;

  // Navigation commune
  const navigation = `
    <header>
      <div class="container">
        <div class="header-content">
          <a href="/" class="logo">${homeContent.header?.title || '🥩 Boucherie Artisanale'}</a>
          <nav>
            <ul>
              <li><a href="/">Accueil</a></li>
              <li><a href="/produits/">Produits</a></li>
              <li><a href="/about/">À propos</a></li>
              <li><a href="/contact/">Contact</a></li>
            </ul>
          </nav>
        </div>
      </div>
    </header>
  `;

  // Footer commun
  const footer = `
    <footer>
      <div class="container">
        <p>&copy; 2025 ${homeContent.header?.title || 'Boucherie Artisanale'}. Tous droits réservés.</p>
        <p>${contactContent.address || ''}</p>
        <p>Site généré le ${new Date().toLocaleString('fr-FR')}</p>
      </div>
    </footer>
  `;

  // 5. Page d'accueil (index.html)
  const indexHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${homeContent.seo?.title || 'Boucherie Artisanale - Qualité et Fraîcheur'}</title>
  <meta name="description" content="${homeContent.seo?.description || 'Découvrez notre boucherie artisanale : viandes fraîches, produits de qualité, service personnalisé.'}">
  <link rel="icon" type="image/png" sizes="192x192" href="/icon-192x192.png">
  <link rel="icon" type="image/png" sizes="512x512" href="/icon-512x512.png">
  <style>${globalCSS}</style>
</head>
<body>
  ${navigation}

  <section class="hero">
    <div class="container">
      <h1>${homeContent.hero?.title || 'Boucherie Artisanale de Qualité'}</h1>
      <p>${homeContent.hero?.subtitle || 'Depuis des générations, nous sélectionnons pour vous les meilleures viandes'}</p>
      <a href="/produits/" class="btn">${homeContent.hero?.buttonText || 'Découvrir nos produits'}</a>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="text-center">
        <h2>Nos Spécialités</h2>
        <p>Une sélection rigoureuse pour votre satisfaction</p>
      </div>
      <div class="grid">
        ${(productsContent.items || []).slice(0, 6).map((product: any) => `
          <div class="card">
            <h3>${product.name || 'Produit'}</h3>
            <p>${product.description || 'Description du produit'}</p>
            <p class="price">${product.price || 'Prix sur demande'}</p>
            ${product.category ? `<p><em>Catégorie: ${product.category}</em></p>` : ''}
          </div>
        `).join('')}
      </div>
      <div class="text-center" style="margin-top: 3rem;">
        <a href="/produits/" class="btn">Voir tous nos produits</a>
      </div>
    </div>
  </section>

  ${footer}
</body>
</html>`;

  fs.writeFileSync(path.join(outDir, 'index.html'), indexHtml);

  // 6. Page produits
  fs.mkdirSync(path.join(outDir, 'produits'), { recursive: true });
  const produitsHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nos Produits - ${homeContent.header?.title || 'Boucherie'}</title>
  <meta name="description" content="Découvrez notre gamme complète de viandes fraîches et produits de charcuterie.">
  <link rel="icon" type="image/png" sizes="192x192" href="/icon-192x192.png">
  <style>${globalCSS}</style>
</head>
<body>
  ${navigation}

  <section class="section">
    <div class="container">
      <h1 style="text-align: center; margin-bottom: 3rem;">Notre Catalogue</h1>
      <div class="grid">
        ${(productsContent.items || []).map((product: any) => `
          <div class="card">
            <h3>${product.name || 'Produit'}</h3>
            <p>${product.description || 'Description du produit'}</p>
            <p class="price">${product.price || 'Prix sur demande'}</p>
            ${product.category ? `<p><em>Catégorie: ${product.category}</em></p>` : ''}
            ${product.origin ? `<p><strong>Origine:</strong> ${product.origin}</p>` : ''}
          </div>
        `).join('')}
      </div>
    </div>
  </section>

  ${footer}
</body>
</html>`;

  fs.writeFileSync(path.join(outDir, 'produits', 'index.html'), produitsHtml);

  // 7. Page À propos
  fs.mkdirSync(path.join(outDir, 'about'), { recursive: true });
  const aboutHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>À propos - ${homeContent.header?.title || 'Boucherie'}</title>
  <meta name="description" content="Découvrez l'histoire et les valeurs de notre boucherie artisanale.">
  <link rel="icon" type="image/png" sizes="192x192" href="/icon-192x192.png">
  <style>${globalCSS}</style>
</head>
<body>
  ${navigation}

  <section class="section">
    <div class="container" style="max-width: 800px;">
      <h1 style="text-align: center; margin-bottom: 3rem;">Notre Histoire</h1>
      <div style="font-size: 1.1rem; line-height: 1.8;">
        <p style="margin-bottom: 2rem;">${aboutContent.story || 'Notre boucherie familiale perpétue depuis des générations un savoir-faire artisanal authentique.'}</p>
        <p style="margin-bottom: 2rem;">${aboutContent.mission || 'Notre mission est de vous proposer des viandes d\'exception, rigoureusement sélectionnées.'}</p>
        <p style="margin-bottom: 2rem;">${aboutContent.values || 'Nos valeurs : qualité irréprochable, respect des traditions, proximité avec nos clients.'}</p>
      </div>
    </div>
  </section>

  ${footer}
</body>
</html>`;

  fs.writeFileSync(path.join(outDir, 'about', 'index.html'), aboutHtml);

  // 8. Page Contact
  fs.mkdirSync(path.join(outDir, 'contact'), { recursive: true });
  const contactHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Contact - ${homeContent.header?.title || 'Boucherie'}</title>
  <meta name="description" content="Contactez-nous pour plus d'informations ou pour passer commande.">
  <link rel="icon" type="image/png" sizes="192x192" href="/icon-192x192.png">
  <style>${globalCSS}</style>
</head>
<body>
  ${navigation}

  <section class="section">
    <div class="container" style="max-width: 800px;">
      <h1 style="text-align: center; margin-bottom: 3rem;">Nous Contacter</h1>
      <div class="contact-info">
        <div class="info-item">
          <strong>📍 Adresse :</strong>
          <span>${contactContent.address || 'Adresse à définir'}</span>
        </div>
        <div class="info-item">
          <strong>📞 Téléphone :</strong>
          <span>${contactContent.phone || 'Téléphone à définir'}</span>
        </div>
        <div class="info-item">
          <strong>📧 Email :</strong>
          <span>${contactContent.email || 'Email à définir'}</span>
        </div>
        <div class="info-item">
          <strong>🕒 Horaires :</strong>
          <span>${contactContent.hours || 'Horaires à définir'}</span>
        </div>
      </div>
    </div>
  </section>

  ${footer}
</body>
</html>`;

  fs.writeFileSync(path.join(outDir, 'contact', 'index.html'), contactHtml);

  // 9. Générer les fichiers Next.js/SEO standards
  
  // Manifest PWA
  const manifest = {
    "name": homeContent.header?.title || "Boucherie Artisanale",
    "short_name": "Boucherie",
    "start_url": "/",
    "display": "standalone",
    "background_color": "#8B0000",
    "theme_color": "#8B0000",
    "description": homeContent.seo?.description || "Boucherie artisanale de qualité",
    "icons": [
      { "src": "/icon-192x192.png", "sizes": "192x192", "type": "image/png" },
      { "src": "/icon-512x512.png", "sizes": "512x512", "type": "image/png" }
    ]
  };
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

  // Robots.txt
  fs.writeFileSync(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: /sitemap.xml`);

  // Sitemap.xml
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>/</loc><lastmod>${new Date().toISOString()}</lastmod><priority>1.0</priority></url>
  <url><loc>/produits/</loc><lastmod>${new Date().toISOString()}</lastmod><priority>0.8</priority></url>
  <url><loc>/about/</loc><lastmod>${new Date().toISOString()}</lastmod><priority>0.6</priority></url>
  <url><loc>/contact/</loc><lastmod>${new Date().toISOString()}</lastmod><priority>0.6</priority></url>
</urlset>`;
  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemap);

  // 404.html
  const notFoundHtml = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Page non trouvée - ${homeContent.header?.title || 'Boucherie'}</title>
  <style>${globalCSS}</style>
</head>
<body>
  ${navigation}
  <section class="section" style="text-align: center; padding: 6rem 0;">
    <div class="container">
      <h1 style="font-size: 4rem; margin-bottom: 1rem;">404</h1>
      <p style="font-size: 1.3rem; margin-bottom: 2rem;">Page non trouvée</p>
      <a href="/" class="btn">← Retour à l'accueil</a>
    </div>
  </section>
  ${footer}
</body>
</html>`;
  fs.writeFileSync(path.join(outDir, '404.html'), notFoundHtml);

  console.log("✅ Build statique production créé avec toutes les pages et le design complet");
}

export async function POST(request: NextRequest) {
  try {
    // � API TÉLÉCHARGEMENT BUILD STATIQUE - NETLIFY COMPATIBLE
    console.log("� API DOWNLOAD-STATIC - NETLIFY READY");
    console.log("� TIMESTAMP:", new Date().toISOString());
    console.log("🌍 PLATFORM:", process.env.NETLIFY ? 'Netlify' : (process.cwd().includes('giovanni') ? 'Local' : 'Vercel'));
    
    // Vérifier que nous sommes en mode admin
    const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
    if (!isAdminMode) {
      return NextResponse.json(
        { success: false, message: "Mode admin requis" },
        { status: 401 }
      );
    }

    // Détection de la plateforme
    const isNetlify = !!process.env.NETLIFY;
    const isLocal = process.cwd().includes('giovanni') && process.cwd().includes('Bureau');
    const isVercel = !isLocal && !isNetlify;
    
    console.log("🔍 Plateforme détectée:", { isNetlify, isLocal, isVercel });

    const projectRoot = process.cwd();
    const buildDir = path.join("/tmp", `build-temp-${Date.now()}`);
    const zipPath = path.join("/tmp", `site-statique-${Date.now()}.zip`);
    
    try {
      // Créer le répertoire temporaire
      console.log("📁 Création du répertoire temporaire:", buildDir);
      fs.mkdirSync(buildDir, { recursive: true });

      if (isNetlify || isLocal) {
        // NETLIFY OU LOCAL - NPX AUTORISÉ - BUILD COMPLET
        console.log("� NETLIFY/LOCAL DÉTECTÉ - NPX AUTORISÉ");
        console.log("� LANCEMENT DU VRAI BUILD NEXT.JS...");

        // Copier tous les fichiers nécessaires pour le build complet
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

        // Copier node_modules pour le build
        console.log("📦 Copie des node_modules...");
        const nodeModulesPath = path.join(projectRoot, 'node_modules');
        const nodeModulesDestPath = path.join(buildDir, 'node_modules');
        if (fs.existsSync(nodeModulesPath)) {
          await copyDirectory(nodeModulesPath, nodeModulesDestPath);
        }

        // Exécuter le script de pre-build s'il existe
        console.log("🔧 Préparation du build statique...");
        const preBuildScript = path.join(buildDir, 'scripts', 'pre-build-static.js');
        if (fs.existsSync(preBuildScript)) {
          await execAsync('node scripts/pre-build-static.js', { cwd: buildDir });
        }

        // LANCER LE VRAI BUILD NEXT.JS (comme npm run build:static)
        console.log("🔨 Exécution du build statique complet...");

        const { stdout, stderr } = await execAsync("npm run build:static", {
          cwd: buildDir,
          timeout: 300000, // 5 minutes
        });

        if (stderr && !stderr.includes("warn") && !stderr.includes("info")) {
          console.error("Erreur build:", stderr);
          throw new Error(`Build failed: ${stderr}`);
        }

        // Vérifier que le dossier out existe
        const outDir = path.join(buildDir, "out");
        if (!fs.existsSync(outDir)) {
          throw new Error("Le dossier de build n'a pas été créé");
        }

        // Exécuter le script de post-build s'il existe
        console.log("🧹 Post-traitement...");
        const postBuildScript = path.join(buildDir, 'scripts', 'post-build-static.js');
        if (fs.existsSync(postBuildScript)) {
          await execAsync('node scripts/post-build-static.js', { cwd: buildDir });
        }

        // Créer le ZIP du vrai dossier out/
        console.log("📦 Création de l'archive du build Next.js...");
        await createZip(outDir, zipPath);

        // Lire le fichier ZIP
        const zipBuffer = fs.readFileSync(zipPath);

        // Nettoyer les fichiers temporaires
        console.log("🧹 Nettoyage...");
        fs.rmSync(buildDir, { recursive: true, force: true });
        fs.rmSync(zipPath, { force: true });

        console.log("✅ Build Next.js complet terminé avec succès");

        // Retourner le fichier ZIP
        return new NextResponse(zipBuffer, {
          status: 200,
          headers: {
            'Content-Type': 'application/zip',
            'Content-Disposition': `attachment; filename="site-statique-nextjs-${new Date().toISOString().split('T')[0]}.zip"`,
            'Content-Length': zipBuffer.length.toString(),
          },
        });

      } else {
        // VERCEL SEULEMENT - BUILD SIMPLIFIÉ
        console.log("🚨 VERCEL DÉTECTÉ - BUILD SIMPLIFIÉ FORCÉ");
        // Copier seulement les essentiels pour Vercel
        const essentialFiles = ['content', 'public'];
        
        for (const file of essentialFiles) {
          const srcPath = path.join(projectRoot, file);
          const destPath = path.join(buildDir, file);
          
          if (fs.existsSync(srcPath)) {
            await copyDirectory(srcPath, destPath);
          }
        }

        // Créer le dossier out et faire le build simplifié
        const outDir = path.join(buildDir, "out");
        fs.mkdirSync(outDir, { recursive: true });

        // Build statique simplifié SANS npx (pour Vercel)
        await createProductionBuild(buildDir, outDir);

        // Créer le ZIP
        console.log("� Création de l'archive Vercel...");
        await createZip(outDir, zipPath);

        // Lire le fichier ZIP
        const zipBuffer = fs.readFileSync(zipPath);

        // Nettoyer les fichiers temporaires
        console.log("🧹 Nettoyage...");
        fs.rmSync(buildDir, { recursive: true, force: true });
        fs.rmSync(zipPath, { force: true });

        console.log("✅ Build statique Vercel terminé avec succès");

        // Retourner le fichier ZIP
        return new NextResponse(zipBuffer, {
          status: 200,
          headers: {
            'Content-Type': 'application/zip',
            'Content-Disposition': `attachment; filename="site-statique-vercel-${new Date().toISOString().split('T')[0]}.zip"`,
            'Content-Length': zipBuffer.length.toString(),
          },
        });
      }

    } catch (buildError) {
      // Nettoyer les répertoires temporaires en cas d'erreur
      if (fs.existsSync(buildDir)) {
        fs.rmSync(buildDir, { recursive: true, force: true });
      }
      if (fs.existsSync(zipPath)) {
        fs.rmSync(zipPath, { force: true });
      }
      throw buildError;
    }

  } catch (error) {
    console.error("❌ Erreur lors du build statique:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erreur lors du build statique",
        details: error instanceof Error ? error.message : "Erreur inconnue",
        version: "5.0-CRITIQUE",
        platform: process.cwd().includes('giovanni') ? 'local' : 'vercel-secure'
      },
      { status: 500 }
    );
  }
}

console.log('🚨 DOWNLOAD-STATIC DEPLOY CRITIQUE V5.0 - sam. 12 juil. 2025 20:30:00 CEST 🚨');
// FORCE VERCEL CACHE BUST - PROTECTION CRITIQUE ACTIVE
