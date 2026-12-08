import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const serverGreeting =
    process.env.SERVER_GREETING || "Default Server Greeting (set SERVER_GREETING in env)";
  const hasSecret = Boolean(process.env.DEMO_API_SECRET);
  const environment = process.env.NEXT_PUBLIC_ENVIRONMENT || process.env.NODE_ENV;

  return NextResponse.json({
    ok: true,
    environment,
    serverGreeting,
    secretConfigured: hasSecret,
    timestamp: new Date().toISOString(),
  });
}
