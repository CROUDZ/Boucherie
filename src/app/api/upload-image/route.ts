import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'Aucun fichier fourni' }, { status: 400 });
    }

    // Vérifier que c'est une image
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'Le fichier doit être une image' }, { status: 400 });
    }

    // Créer un nom de fichier unique
    const timestamp = Date.now();
    const filename = `${timestamp}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    
    // Déterminer le répertoire de destination
    const isProduction = process.env.NODE_ENV === 'production';
    const uploadsDir = isProduction 
      ? '/tmp/uploads' 
      : path.join(process.cwd(), 'public', 'uploads');

    // S'assurer que le répertoire existe
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Chemin complet du fichier
    const filePath = path.join(uploadsDir, filename);

    // Convertir le fichier en buffer et l'écrire
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    fs.writeFileSync(filePath, buffer);

    // Retourner l'URL de l'image
    const imageUrl = isProduction 
      ? `/api/image/${filename}` // En production, servir via une API
      : `/uploads/${filename}`;   // En développement, servir statiquement

    return NextResponse.json({ 
      imageUrl: imageUrl, // ✅ Correction: utiliser "imageUrl" au lieu de "url"
      filename: filename,
      size: file.size,
      type: file.type
    });

  } catch (error) {
    console.error('Erreur upload image:', error);
    return NextResponse.json({ 
      error: 'Erreur lors de l\'upload de l\'image' 
    }, { status: 500 });
  }
}
