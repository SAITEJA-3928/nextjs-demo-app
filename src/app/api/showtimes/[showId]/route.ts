import { NextRequest, NextResponse } from "next/server";
import { SEAT_TIERS, SNACK_MENU } from "@/lib/seat-layout";
import { getShowtimeBundle } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ showId: string }> }
) {
  try {
    const { showId } = await context.params;
    const decodedShowId = decodeURIComponent(showId);
    const bundle = await getShowtimeBundle(decodedShowId);

    if (!bundle.showtime || !bundle.movie || !bundle.theatre) {
      return NextResponse.json(
        { ok: false, error: "Showtime not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      ...bundle,
      seatTiers: SEAT_TIERS,
      snacksMenu: SNACK_MENU,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to load showtime",
      },
      { status: 500 }
    );
  }
}
