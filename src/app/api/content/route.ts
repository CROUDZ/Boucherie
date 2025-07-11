import { NextResponse } from "next/server";

// Use force-static for compatibility with static export
export const dynamic = "force-static";
export const runtime = "nodejs";

export async function GET() {
  // In production builds, return an error
  return NextResponse.json(
    { error: "API not available in production mode" },
    { status: 404 },
  );
}

export async function POST() {
  // In production builds, return an error
  return NextResponse.json(
    { error: "API not available in production mode" },
    { status: 404 },
  );
}
