import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";

export async function GET(request: NextRequest) {
  try {
    const isDevelopment = process.env.NODE_ENV === "development";
    const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";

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

    // Get the project root directory
    const projectRoot = process.cwd();
    const outDir = path.join(projectRoot, "out");
    
    // If no out directory exists, offer to run a build first
    if (!fs.existsSync(outDir)) {
      return NextResponse.json(
        {
          success: false,
          message: "No build available",
          details: "No production build found. Please run a build first using the admin interface.",
          action: "build_required"
        },
        { status: 404 }
      );
    }

    // Look for existing pre-built archive first
    const timestamp = new Date().toISOString().split('T')[0];
    const preBuiltArchive = path.join(projectRoot, `boucherie-production-${timestamp}.tar.gz`);
    
    if (fs.existsSync(preBuiltArchive)) {
      console.log("Using pre-built archive:", preBuiltArchive);
      const stats = fs.statSync(preBuiltArchive);
      const fileBuffer = fs.readFileSync(preBuiltArchive);
      const filename = `boucherie-production-${timestamp}.tar.gz`;
      
      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'application/gzip',
          'Content-Disposition': `attachment; filename="${filename}"`,
          'Content-Length': stats.size.toString(),
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        },
      });
    }

    // Create archive on-the-fly if no pre-built one exists
    console.log("Creating new archive from:", outDir);
    
    // Use Node.js spawn for maximum reliability
    const { spawn } = require('child_process');
    const tempArchivePath = path.join(projectRoot, `temp-download-${Date.now()}.tar.gz`);
    
    await new Promise<void>((resolve, reject) => {
      const child = spawn('tar', ['-czf', tempArchivePath, '-C', outDir, '.'], {
        stdio: ['pipe', 'pipe', 'pipe']
      });
      
      let stderr = '';
      child.stderr.on('data', (data: Buffer) => {
        stderr += data.toString();
      });
      
      child.on('close', (code: number | null) => {
        if (code !== 0) {
          reject(new Error(`tar command failed with code ${code}: ${stderr}`));
        } else {
          resolve();
        }
      });
      
      child.on('error', (error: Error) => {
        reject(error);
      });
    });

    // Verify archive was created
    if (!fs.existsSync(tempArchivePath)) {
      throw new Error("Archive file was not created");
    }
    
    const stats = fs.statSync(tempArchivePath);
    if (stats.size === 0) {
      throw new Error("Archive file is empty");
    }
    
    console.log(`Archive created successfully: ${stats.size} bytes`);

    // Read and return the archive
    const fileBuffer = fs.readFileSync(tempArchivePath);
    
    // Clean up temp file
    try {
      fs.unlinkSync(tempArchivePath);
    } catch (cleanupError) {
      console.warn("Could not clean up temp file:", cleanupError);
    }

    const filename = `boucherie-production-${timestamp}.tar.gz`;
    
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/gzip',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': stats.size.toString(),
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    });

  } catch (error) {
    console.error("Download error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Download failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
