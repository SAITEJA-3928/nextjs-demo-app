import { NextResponse } from "next/server";
import { getDbStatus } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const dbStatus = await getDbStatus();
  return NextResponse.json({
    ok: true,
    service: "CinePulse Node.js API",
    runtime: "nodejs",
    environment: process.env.NEXT_PUBLIC_ENVIRONMENT || process.env.NODE_ENV,
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
}
