import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

// Désactiver le cache dynamique pour permettre un cache personnalisé
export const dynamic = 'force-static';
export const revalidate = 3600; // Revalider toutes les heures

// Cache en mémoire simple
const contentCache = new Map<string, { data: Record<string, unknown>; timestamp: number }>();
const CACHE_DURATION = 300000; // 5 minutes en millisecondes

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await context.params;
    
    // Sécurité : vérifier que le fichier demandé est bien un .json
    if (!filename.endsWith('.json')) {
      return NextResponse.json(
        { error: 'Only JSON files are allowed' },
        { status: 400 }
      );
    }

    // Vérifier le cache en premier
    const cached = contentCache.get(filename);
    const now = Date.now();
    
    if (cached && (now - cached.timestamp) < CACHE_DURATION) {
      return NextResponse.json(cached.data, {
        headers: {
          'Cache-Control': 'public, max-age=300, s-maxage=3600',
          'CDN-Cache-Control': 'public, max-age=3600',
          'Vary': 'Accept-Encoding',
          'X-Cache': 'HIT',
        },
      });
    }

    // Construire le chemin vers le fichier de contenu
    const filePath = path.join(process.cwd(), 'content', filename);
    
    // Lire le fichier
    const fileContent = await fs.readFile(filePath, 'utf8');
    const jsonContent = JSON.parse(fileContent);
    
    // Mettre en cache
    contentCache.set(filename, { data: jsonContent, timestamp: now });
    
    return NextResponse.json(jsonContent, {
      headers: {
        'Cache-Control': 'public, max-age=300, s-maxage=3600',
        'CDN-Cache-Control': 'public, max-age=3600',
        'Vary': 'Accept-Encoding',
        'X-Cache': 'MISS',
      },
    });
    
  } catch (error) {
    console.error('Error reading content file:', error);
    
    if (error instanceof Error && error.message.includes('ENOENT')) {
      return NextResponse.json(
        { error: 'Content file not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
