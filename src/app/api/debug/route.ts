import { NextResponse } from "next/server";
import { FEATURES } from "@/lib/app-config";

export async function GET() {
  const debug = {
    environment: {
      NODE_ENV: process.env.NODE_ENV,
      NEXT_PUBLIC_ADMIN_MODE: process.env.NEXT_PUBLIC_ADMIN_MODE,
      NEXT_PUBLIC_STATIC_MODE: process.env.NEXT_PUBLIC_STATIC_MODE,
    },
    features: FEATURES,
    timestamp: new Date().toISOString(),
  };

  return NextResponse.json(debug);
}
