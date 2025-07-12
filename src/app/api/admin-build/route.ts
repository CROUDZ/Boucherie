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

    console.log("🚀 Démarrage du build admin...");

    // Lancer le build admin
    const { stdout, stderr } = await execAsync("npm run build:admin", {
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

    console.log("✅ Build admin terminé");

    return NextResponse.json({
      success: true,
      message: "Build admin terminé avec succès",
      output: stdout,
    });

  } catch (error) {
    console.error("❌ Erreur lors du build admin:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erreur lors du build admin",
        details: error instanceof Error ? error.message : "Erreur inconnue",
      },
      { status: 500 }
    );
  }
}
