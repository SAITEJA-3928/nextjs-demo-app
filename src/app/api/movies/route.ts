import { NextRequest, NextResponse } from "next/server";
import { listMovies } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") || undefined;
    const language = searchParams.get("language") || undefined;
    const genre = searchParams.get("genre") || undefined;
    const format = searchParams.get("format") || undefined;
    const statusParam = searchParams.get("status");
    const status =
      statusParam === "now_showing" || statusParam === "coming_soon"
        ? statusParam
        : undefined;

    const data = await listMovies({ q, language, genre, format, status });
    return NextResponse.json({ ok: true, ...data });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to load movies",
      },
      { status: 500 }
    );
  }
}
