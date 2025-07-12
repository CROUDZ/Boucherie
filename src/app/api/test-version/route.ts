import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Route de test pour vérifier que notre code est bien déployé
export async function GET(request: NextRequest) {
  const currentPath = process.cwd();
  const timestamp = new Date().toISOString();
  
  return NextResponse.json({
    message: "🧪 Test API - Vérification déploiement",
    version: "V2.0-2025-07-12-17:45",
    timestamp,
    environment: {
      cwd: currentPath,
      isVercel: !!(process.env.VERCEL || process.env.VERCEL_ENV),
      nodeEnv: process.env.NODE_ENV,
      vercelEnv: process.env.VERCEL_ENV,
      nowRegion: process.env.NOW_REGION,
    },
    detection: {
      hasVercelPath: currentPath.includes('/home/sbx_') || currentPath.includes('/var/task'),
      hasVercelEnv: !!(process.env.VERCEL || process.env.VERCEL_ENV),
      isProduction: process.env.NODE_ENV === 'production',
      containsGiovanni: currentPath.includes('giovanni'),
      wouldTriggerProtection: (
        currentPath.includes('/home/sbx_') || 
        currentPath.includes('/var/task') ||
        !!process.env.VERCEL ||
        !!process.env.VERCEL_ENV ||
        process.env.NODE_ENV === 'production' ||
        !currentPath.includes('giovanni')
      )
    },
    buildApiStatus: "✅ V2.0 Protection absolue active"
  });
}
