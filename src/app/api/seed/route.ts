import { NextResponse } from "next/server";
import { reseedDatabase } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const summary = await reseedDatabase();
    return NextResponse.json({
      ok: true,
      message: "Catalog and showtimes seeded successfully.",
      ...summary,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to seed database",
      },
      { status: 500 }
    );
  }
}
