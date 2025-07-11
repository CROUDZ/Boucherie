import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  // Retourner les noms des fichiers JSON statiques
  return [
    { file: 'home.json' },
    { file: 'about.json' },
    { file: 'products.json' },
    { file: 'contact.json' },
  ];
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ file: string }> }
) {
  try {
    const { file } = await params;
    
    // Valider le nom du fichier
    if (!file || !file.endsWith('.json')) {
      return NextResponse.json(
        { error: 'Nom de fichier invalide' },
        { status: 400 }
      );
    }

    // Chemin vers le fichier de contenu
    const contentPath = path.join(process.cwd(), 'content', file);
    
    try {
      // Lire le contenu
      const content = await readFile(contentPath, 'utf-8');
      const contentData = JSON.parse(content);
      
      // Retourner avec des headers pour éviter la mise en cache
      return new NextResponse(JSON.stringify(contentData), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store, no-cache, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        },
      });
    } catch (fileError) {
      console.error(`Erreur lecture fichier ${file}:`, fileError);
      return NextResponse.json(
        { error: `Fichier ${file} introuvable` },
        { status: 404 }
      );
    }
    
  } catch (error) {
    console.error('Erreur API content:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
