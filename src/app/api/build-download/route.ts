import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import fs from "fs";

const execAsync = promisify(exec);

export async function POST(request: NextRequest) {
  try {
    // Check if we're in development mode or build mode
    const isDevelopment = process.env.NODE_ENV === "development";
    const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
    
    // Build functionality is available in development with admin mode
    // or when explicitly not in static export mode
    const buildingStaticSite = process.env.FORCE_STATIC_EXPORT === "true" && !isDevelopment;

    // If we're building a static site (not in dev mode), build functionality is not available
    if (buildingStaticSite) {
      return NextResponse.json(
        {
          success: false,
          message: "Build functionality not available in static export mode",
          details: "This feature requires server-side functionality and is not available in static sites",
        },
        { status: 501 }
      );
    }

    // Only allow in admin mode
    if (!isAdminMode) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
          details: "Admin mode required",
        },
        { status: 401 }
      );
    }

    console.log("🚀 Starting optimized build process...");

    // Get the project root directory
    const projectRoot = process.cwd();
    console.log("📁 Project root:", projectRoot);
    const buildScript = path.join(projectRoot, "build-optimized.sh");
    console.log("🔍 Looking for build script at:", buildScript);

    // Check if build script exists
    if (!fs.existsSync(buildScript)) {
      console.error("❌ Build script not found at:", buildScript);
      return NextResponse.json(
        {
          success: false,
          message: "Build script not found",
          details: `build-optimized.sh not found at ${buildScript}`,
        },
        { status: 404 }
      );
    }

    console.log("✅ Build script found at:", buildScript);

    // Make sure the script is executable
    await execAsync(`chmod +x "${buildScript}"`);

    // Execute the build script
    console.log("📦 Executing build script...");
    
    // Use a more robust execution approach that won't interfere with the dev server
    const { stdout, stderr } = await execAsync(`bash -c 'cd "${projectRoot}" && bash build-optimized.sh'`, {
      maxBuffer: 1024 * 1024 * 10, // 10MB buffer
      timeout: 300000, // 5 minutes timeout
    });

    // Check for critical errors, but allow warnings
    if (stderr && stderr.includes("Error:") && !stderr.includes("warning")) {
      console.error("Build stderr:", stderr);
      return NextResponse.json(
        {
          success: false,
          message: "Build failed",
          details: stderr,
        },
        { status: 500 }
      );
    }

    console.log("✅ Build completed successfully");
    console.log("Build output:", stdout);

    // Check if the out directory was created
    const outDir = path.join(projectRoot, "out");
    const buildExists = fs.existsSync(outDir);
    
    // Always make download available if out directory exists, regardless of new build success
    const downloadAvailable = buildExists;

    return NextResponse.json({
      success: true,
      message: "Build completed successfully",
      details: stdout,
      buildPath: buildExists ? "/out" : null,
      downloadPath: downloadAvailable ? "/api/downloads" : null,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error("Build error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Build failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// Méthode GET pour vérifier le statut
export async function GET() {
  const isDevelopment = process.env.NODE_ENV === "development";
  const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
  const isStaticExport = process.env.FORCE_STATIC_EXPORT === "true";
  const buildingStaticSite = isStaticExport && !isDevelopment;
  
  return NextResponse.json({
    message: "API de build disponible",
    methods: ["GET", "POST"],
    description: "Utilisez POST pour déclencher un build de production",
    status: {
      development: isDevelopment,
      adminMode: isAdminMode,
      staticExport: isStaticExport,
      buildingStaticSite: buildingStaticSite,
      available: !buildingStaticSite && isAdminMode
    },
    requirements: "Admin mode required for build functionality"
  });
}
