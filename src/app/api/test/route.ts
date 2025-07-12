import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const isAdminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
  const forceStaticExport = process.env.FORCE_STATIC_EXPORT === "true";
  
  return NextResponse.json({
    message: "API de test fonctionnelle",
    timestamp: new Date().toISOString(),
    environment: {
      adminMode: isAdminMode,
      staticExport: forceStaticExport,
      nodeEnv: process.env.NODE_ENV,
    },
    success: true,
  });
}
