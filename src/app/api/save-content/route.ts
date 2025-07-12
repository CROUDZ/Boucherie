import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    // Vérifier que nous sommes en mode admin
    const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
    if (!isAdminMode) {
      return NextResponse.json(
        { success: false, message: "Mode admin requis" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { file, field, value } = body;

    // Validation des paramètres
    if (!file || !field || value === undefined) {
      return NextResponse.json(
        { success: false, message: "Paramètres manquants: file, field, value requis" },
        { status: 400 }
      );
    }

    // Validation du nom de fichier pour la sécurité
    const allowedFiles = ['home', 'about', 'contact', 'products'];
    if (!allowedFiles.includes(file)) {
      return NextResponse.json(
        { success: false, message: "Fichier non autorisé" },
        { status: 400 }
      );
    }

    // Sur Vercel, nous ne pouvons pas écrire dans le système de fichiers
    // Nous devons utiliser une approche différente
    const isVercel = process.env.VERCEL === "1";
    
    if (isVercel) {
      // Sur Vercel, on stocke les changements dans les headers de réponse pour le cache côté client
      console.log(`📝 Vercel - Changement détecté: ${file}.${field} = ${value}`);
      
      // Créer un timestamp unique pour invalider le cache
      const timestamp = Date.now();
      
      return NextResponse.json({
        success: true,
        message: `Champ ${field} mis à jour avec succès`,
        file,
        field,
        value,
        platform: "vercel",
        timestamp,
        temporaryChange: true,
        note: `Sur Vercel, les changements sont temporaires. Utilisez le bouton 'Générer site statique' pour créer une version avec vos modifications.`
      }, {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
          'x-content-updated': timestamp.toString(),
          'x-updated-field': `${file}.${field}`,
          'x-updated-value': String(value)
        }
      });
    }

    // Code original pour l'environnement de développement
    const contentPath = path.join(process.cwd(), 'content', `${file}.json`);
    const publicContentPath = path.join(process.cwd(), 'public', 'content', `${file}.json`);
    const publicApiContentPath = path.join(process.cwd(), 'public', 'api', 'content', `${file}.json`);

    // Lire le contenu existant
    let contentData: any = {};
    if (fs.existsSync(contentPath)) {
      const contentText = fs.readFileSync(contentPath, 'utf8');
      contentData = JSON.parse(contentText);
    }

    // Mettre à jour le champ spécifique
    // Gestion des champs imbriqués (ex: "hero.title")
    const fieldParts = field.split('.');
    let current: any = contentData;
    
    for (let i = 0; i < fieldParts.length - 1; i++) {
      if (!current[fieldParts[i]]) {
        current[fieldParts[i]] = {};
      }
      current = current[fieldParts[i]];
    }
    
    current[fieldParts[fieldParts.length - 1]] = value;

    // Sauvegarder dans tous les emplacements
    const updatedContent = JSON.stringify(contentData, null, 2);
    
    // Créer les dossiers s'ils n'existent pas
    fs.mkdirSync(path.dirname(contentPath), { recursive: true });
    fs.mkdirSync(path.dirname(publicContentPath), { recursive: true });
    fs.mkdirSync(path.dirname(publicApiContentPath), { recursive: true });

    // Écrire les fichiers
    fs.writeFileSync(contentPath, updatedContent);
    fs.writeFileSync(publicContentPath, updatedContent);
    fs.writeFileSync(publicApiContentPath, updatedContent);

    console.log(`✅ Contenu sauvegardé: ${file}.${field} = ${value}`);

    return NextResponse.json({
      success: true,
      message: `Champ ${field} mis à jour avec succès`,
      file,
      field,
      value,
    });

  } catch (error) {
    console.error("❌ Erreur lors de la sauvegarde:", error);
    return NextResponse.json(
      { 
        success: false, 
        message: "Erreur interne du serveur",
        details: error instanceof Error ? error.message : "Erreur inconnue"
      },
      { status: 500 }
    );
  }
}
