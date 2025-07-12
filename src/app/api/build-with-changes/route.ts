import { NextRequest, NextResponse } from "next/server";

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

    const { temporaryChanges } = await request.json();

    if (!temporaryChanges) {
      return NextResponse.json(
        { success: false, message: "Changements temporaires requis" },
        { status: 400 }
      );
    }

    // Relancer le build avec les changements temporaires
    const buildResponse = await fetch(`${request.nextUrl.origin}/api/build`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ temporaryChanges })
    });

    if (!buildResponse.ok) {
      throw new Error('Erreur lors du build avec changements temporaires');
    }

    const buildResult = await buildResponse.json();
    
    return NextResponse.json({
      success: true,
      message: "Build avec changements temporaires généré avec succès",
      downloadId: buildResult.downloadId,
      ...buildResult
    });

  } catch (error) {
    console.error("❌ Erreur lors du build avec changements temporaires:", error);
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
