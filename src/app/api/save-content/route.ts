import { NextRequest, NextResponse } from "next/server";
import { writeFile, readFile } from "fs/promises";
import path from "path";

export const dynamic = "force-static";

export async function POST(request: NextRequest) {
  try {
    const { file, field, value } = await request.json();

    if (!file || !field || value === undefined) {
      return NextResponse.json(
        { error: "Paramètres manquants: file, field, value requis" },
        { status: 400 },
      );
    }

    // Chemin vers le fichier de contenu
    const contentPath = path.join(process.cwd(), "content", `${file}.json`);

    // Lire le contenu actuel
    const currentContent = await readFile(contentPath, "utf-8");
    const contentData = JSON.parse(currentContent);

    // Mettre à jour le champ
    contentData[field] = value;

    // Sauvegarder le fichier
    await writeFile(contentPath, JSON.stringify(contentData, null, 2), "utf-8");

    // Aussi mettre à jour les copies dans public/
    const publicApiPath = path.join(
      process.cwd(),
      "public",
      "api",
      "content",
      `${file}.json`,
    );
    const publicContentPath = path.join(
      process.cwd(),
      "public",
      "content",
      `${file}.json`,
    );

    await writeFile(
      publicApiPath,
      JSON.stringify(contentData, null, 2),
      "utf-8",
    );
    await writeFile(
      publicContentPath,
      JSON.stringify(contentData, null, 2),
      "utf-8",
    );

    return NextResponse.json({
      success: true,
      message: `Champ ${field} mis à jour dans ${file}.json`,
    });
  } catch (error) {
    console.error("Erreur lors de la sauvegarde:", error);
    return NextResponse.json(
      { error: "Erreur lors de la sauvegarde du contenu" },
      { status: 500 },
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: "API de sauvegarde de contenu - Utilisez POST pour sauvegarder",
  });
}
