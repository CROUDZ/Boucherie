import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

// export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    // Vérifier le mode admin
    if (process.env.NEXT_PUBLIC_ADMIN_MODE !== "true") {
      return NextResponse.json(
        {
          success: false,
          error: "Mode admin requis pour sauvegarder le contenu",
        },
        { status: 403 },
      );
    }

    const body = await request.json();
    const { fileName, content } = body;

    if (!fileName || !content) {
      return NextResponse.json(
        {
          success: false,
          error: "fileName et content sont requis",
        },
        { status: 400 },
      );
    }

    // Validation du nom de fichier (sécurité)
    const validFiles = [
      "home.json",
      "about.json",
      "products.json",
      "contact.json",
    ];
    if (!validFiles.includes(fileName)) {
      return NextResponse.json(
        {
          success: false,
          error: `Fichier non autorisé. Fichiers valides: ${validFiles.join(", ")}`,
        },
        { status: 400 },
      );
    }

    console.log(`💾 [SAVE] Sauvegarde de ${fileName}...`);

    // Chemins des fichiers
    const contentDir = path.join(process.cwd(), "content");
    const publicContentDir = path.join(process.cwd(), "public", "content");
    const publicApiContentDir = path.join(
      process.cwd(),
      "public",
      "api",
      "content",
    );

    const sourcePath = path.join(contentDir, fileName);
    const publicPath = path.join(publicContentDir, fileName);
    const apiPath = path.join(publicApiContentDir, fileName);

    // Formater le contenu JSON
    const jsonContent = JSON.stringify(content, null, 2);

    // S'assurer que les dossiers existent
    await fs.mkdir(contentDir, { recursive: true });
    await fs.mkdir(publicContentDir, { recursive: true });
    await fs.mkdir(publicApiContentDir, { recursive: true });

    // Écrire dans tous les emplacements
    await Promise.all([
      fs.writeFile(sourcePath, jsonContent, "utf8"),
      fs.writeFile(publicPath, jsonContent, "utf8"),
      fs.writeFile(apiPath, jsonContent, "utf8"),
    ]);

    console.log(
      `✅ [SAVE] ${fileName} sauvegardé avec succès dans tous les emplacements`,
    );

    return NextResponse.json({
      success: true,
      message: `Contenu de ${fileName} sauvegardé avec succès`,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ [SAVE] Erreur lors de la sauvegarde:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Erreur inconnue lors de la sauvegarde",
      },
      { status: 500 },
    );
  }
}
