import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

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

    // Construire le chemin vers le fichier de contenu
    const filePath = path.join(process.cwd(), 'content', filename);
    
    // Lire le fichier
    const fileContent = await fs.readFile(filePath, 'utf8');
    const jsonContent = JSON.parse(fileContent);
    
    return NextResponse.json(jsonContent, {
      headers: {
        'Cache-Control': 'public, max-age=60, stale-while-revalidate=300'
      }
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
