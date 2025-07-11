import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";
import { exec, spawn } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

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

    // Create archive on-the-fly from out directory
    // Use tar.gz as ZIP seems to have buffer overflow issues on this system
    const archiveFilename = `boucherie-production-${new Date().toISOString().split('T')[0]}.tar.gz`;
    const tempArchivePath = path.join(projectRoot, `temp-download-${Date.now()}.tar.gz`);
    
    try {
      // Create TAR.GZ using the most reliable method possible
      console.log("Creating TAR.GZ from:", outDir);
      console.log("Archive will be created at:", tempArchivePath);
      
      // Use the simplest tar command that works
      const tarCommand = `tar -czf "${tempArchivePath}" -C "${outDir}" .`;
      console.log("Executing TAR command:", tarCommand);
      
      // Use spawn for better reliability
      await new Promise((resolve, reject) => {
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
            resolve(code);
          }
        });
        
        child.on('error', (error: Error) => {
          reject(error);
        });
      });
      
      // Verify archive was created and has content
      if (!fs.existsSync(tempArchivePath)) {
        throw new Error("Archive file was not created");
      }
      
      const stats = fs.statSync(tempArchivePath);
      if (stats.size === 0) {
        throw new Error("Archive file is empty");
      }
      
      console.log(`Archive created successfully: ${stats.size} bytes`);

      // Read the archive file
      const fileBuffer = fs.readFileSync(tempArchivePath);

      // Clean up temp file
      try {
        fs.unlinkSync(tempArchivePath);
      } catch (cleanupError) {
        console.warn("Could not clean up temp file:", cleanupError);
      }

      // Return the file as download with proper headers
      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'application/gzip',
          'Content-Disposition': `attachment; filename="${archiveFilename}"`,
          'Content-Length': stats.size.toString(),
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        },
      });

    } catch (archiveError) {
      // Clean up temp file if it exists
      if (fs.existsSync(tempArchivePath)) {
        fs.unlinkSync(tempArchivePath);
      }
      
      console.error("Archive creation error:", archiveError);
      
      // Try alternative method with ZIP (fallback)
      try {
        console.log("Trying ZIP as fallback method...");
        const zipFilename = `boucherie-production-${new Date().toISOString().split('T')[0]}.zip`;
        const altZipPath = path.join(projectRoot, `alt-temp-${Date.now()}.zip`);
        
        // Try with minimal zip options to avoid buffer overflow
        await execAsync(`cd "${projectRoot}" && tar -cf - out/ | gzip > "${altZipPath}.tar.gz"`, {
          maxBuffer: 1024 * 1024 * 50,
          timeout: 120000,
        });
        
        const actualPath = `${altZipPath}.tar.gz`;
        if (fs.existsSync(actualPath)) {
          const altStats = fs.statSync(actualPath);
          const altBuffer = fs.readFileSync(actualPath);
          fs.unlinkSync(actualPath);
          
          console.log(`Alternative archive created: ${altStats.size} bytes`);
          
          return new NextResponse(altBuffer, {
            status: 200,
            headers: {
              'Content-Type': 'application/gzip',
              'Content-Disposition': `attachment; filename="${archiveFilename}"`,
              'Content-Length': altStats.size.toString(),
              'Cache-Control': 'no-cache, no-store, must-revalidate',
              'Pragma': 'no-cache',
              'Expires': '0',
            },
          });
        }
      } catch (altError) {
        console.error("Alternative archive method also failed:", altError);
      }
      
      return NextResponse.json(
        {
          success: false,
          message: "Archive creation failed",
          details: `Unable to create archive: ${archiveError instanceof Error ? archiveError.message : 'Unknown error'}`,
        },
        { status: 500 }
      );
    }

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
