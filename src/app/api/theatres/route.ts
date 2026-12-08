import { NextRequest, NextResponse } from "next/server";
import { CITIES } from "@/lib/seed-data";
import { listTheatres } from "@/lib/store";
import { CityName } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const cityParam = searchParams.get("city") as CityName | null;
    const city =
      cityParam && CITIES.includes(cityParam) ? cityParam : undefined;
    const theatres = await listTheatres(city);
    return NextResponse.json({ ok: true, theatres });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to load theatres",
      },
      { status: 500 }
    );
  }
}
