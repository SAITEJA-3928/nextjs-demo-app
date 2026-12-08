import { NextRequest, NextResponse } from "next/server";
import { createBooking, listBookings } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email") || undefined;
    const bookingCode = searchParams.get("bookingCode") || undefined;
    const codesParam = searchParams.get("codes");
    const codes = codesParam
      ? codesParam
          .split(",")
          .map((c) => c.trim().toUpperCase())
          .filter(Boolean)
      : undefined;

    const bookings = await listBookings({ email, bookingCode, codes });
    return NextResponse.json({ ok: true, bookings });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to fetch bookings",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await createBooking({
      showId: String(body.showId || ""),
      seats: Array.isArray(body.seats) ? body.seats : [],
      snacks: Array.isArray(body.snacks) ? body.snacks : [],
      customerName: String(body.customerName || ""),
      customerEmail: String(body.customerEmail || ""),
      customerPhone: String(body.customerPhone || ""),
      paymentMethod:
        body.paymentMethod === "Card" || body.paymentMethod === "Wallet"
          ? body.paymentMethod
          : "UPI",
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(
      { ok: true, booking: result.booking },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to create booking",
      },
      { status: 500 }
    );
  }
}
