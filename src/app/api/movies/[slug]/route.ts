import { NextRequest, NextResponse } from "next/server";
import { CITIES } from "@/lib/seed-data";
import { getMovieDetails } from "@/lib/store";
import { CityName } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const { searchParams } = new URL(request.url);
    const cityParam = searchParams.get("city") as CityName | null;
    const city =
      cityParam && CITIES.includes(cityParam) ? cityParam : "Hyderabad";
    const date = searchParams.get("date") || undefined;

    const data = await getMovieDetails(slug, { city, date });
    if (!data.movie) {
      return NextResponse.json(
        { ok: false, error: "Movie not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, city, ...data });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to fetch movie",
      },
      { status: 500 }
    );
  }
}
