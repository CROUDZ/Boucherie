import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import archiver from "archiver";

export const dynamic = "force-dynamic";

const execAsync = promisify(exec);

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

    console.log("🚀 Démarrage du build statique...");

    // Utiliser le script de build sécurisé qui n'interfère pas avec le serveur dev
    const { stdout, stderr } = await execAsync("bash build-static-safe.sh", {
      cwd: process.cwd(),
      timeout: 300000, // 5 minutes
    });

    if (stderr && !stderr.includes("warn")) {
      console.error("Erreur build:", stderr);
      return NextResponse.json(
        { 
          success: false, 
          message: "Erreur lors du build",
          details: stderr 
        },
        { status: 500 }
      );
    }

    console.log("✅ Build statique terminé");

    // Vérifier que le dossier out existe
    const outDir = path.join(process.cwd(), "out");
    if (!fs.existsSync(outDir)) {
      return NextResponse.json(
        { 
          success: false, 
          message: "Le dossier de build n'a pas été créé" 
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Build statique terminé avec succès",
      output: stdout,
    });

  } catch (error) {
    console.error("❌ Erreur lors du build statique:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erreur lors du build statique",
        details: error instanceof Error ? error.message : "Erreur inconnue",
      },
      { status: 500 }
    );
  }
}
