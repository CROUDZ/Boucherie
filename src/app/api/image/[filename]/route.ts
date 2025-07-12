import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET(
  request: NextRequest,
  { params }: { params: { filename: string } }
) {
  try {
    const filename = params.filename;
    
    // Sécurité : vérifier que le nom de fichier ne contient pas de chemin
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return NextResponse.json({ error: 'Nom de fichier invalide' }, { status: 400 });
    }

    const filePath = path.join('/tmp/uploads', filename);

    // Vérifier que le fichier existe
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Image non trouvée' }, { status: 404 });
    }

    // Lire le fichier
    const fileBuffer = fs.readFileSync(filePath);
    
    // Déterminer le type MIME basé sur l'extension
    const ext = path.extname(filename).toLowerCase();
    let contentType = 'application/octet-stream';
    
    switch (ext) {
      case '.jpg':
      case '.jpeg':
        contentType = 'image/jpeg';
        break;
      case '.png':
        contentType = 'image/png';
        break;
      case '.gif':
        contentType = 'image/gif';
        break;
      case '.webp':
        contentType = 'image/webp';
        break;
      case '.svg':
        contentType = 'image/svg+xml';
        break;
    }

    // Retourner l'image avec les bons headers
    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });

  } catch (error) {
    console.error('Erreur lors de la récupération de l\'image:', error);
    return NextResponse.json({ 
      error: 'Erreur lors de la récupération de l\'image' 
    }, { status: 500 });
  }
}
