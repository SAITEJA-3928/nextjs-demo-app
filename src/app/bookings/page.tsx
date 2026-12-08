"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Search, Ticket, Trash2 } from "lucide-react";
import { useAppContext } from "@/components/CityProvider";
import { TicketQR } from "@/components/TicketQR";
import { Booking } from "@/lib/types";

export default function BookingsPage() {
  const { savedBookingCodes } = useAppContext();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [lookupInput, setLookupInput] = useState("");
  const [cancellingCode, setCancellingCode] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadBookings = useCallback(
    async (queryText?: string) => {
      setLoading(true);
      try {
        const trimmed = (queryText ?? "").trim();
        let url = "/api/bookings";

        if (trimmed) {
          if (trimmed.toUpperCase().startsWith("CP-")) {
            url = `/api/bookings?bookingCode=${encodeURIComponent(trimmed)}`;
          } else {
            url = `/api/bookings?email=${encodeURIComponent(trimmed)}`;
          }
        } else if (savedBookingCodes.length > 0) {
          url = `/api/bookings?codes=${encodeURIComponent(savedBookingCodes.join(","))}`;
        }

        const res = await fetch(url, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setBookings(data.bookings || []);
        }
      } finally {
        setLoading(false);
      }
    },
    [savedBookingCodes]
  );

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    loadBookings(lookupInput);
  };

  const handleCancel = async (bookingCode: string) => {
    setCancellingCode(bookingCode);
    setFeedback(null);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(bookingCode)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setBookings((prev) =>
          prev.map((b) =>
            b.bookingCode === bookingCode ? { ...b, status: "cancelled" } : b
          )
        );
        setFeedback(
          `Booking ${bookingCode} cancelled and seats released back to the theatre.`
        );
      } else {
        setFeedback(data.error || "Could not cancel booking.");
      }
    } finally {
      setCancellingCode(null);
    }
  };

  return (
    <main className="container-wide" style={{ paddingTop: "2rem" }}>
      <div className="section-header">
        <div>
          <h1 className="section-title" style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
            <Ticket size={24} color="#f43f5e" />
            My M-Tickets & Bookings
          </h1>
          <p className="section-sub">
            Retrieve your digital passes by email or booking ID, or cancel to release seats
          </p>
        </div>
        <Link href="/" className="btn-secondary">
          Book New Show
        </Link>
      </div>

      {/* Lookup Bar */}
      <form
        onSubmit={handleSearch}
        className="toolbar-panel"
        style={{ marginTop: 0, marginBottom: "1.75rem" }}
      >
        <div className="search-row">
          <div className="search-input-wrap">
            <Search size={17} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search by email (e.g. you@example.com) or Booking ID (e.g. CP-A1B2C3)..."
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-primary">
            Find Tickets
          </button>
          {lookupInput && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setLookupInput("");
                loadBookings("");
              }}
            >
              Show Recent
            </button>
          )}
        </div>
      </form>

      {feedback && (
        <div
          style={{
            background: "rgba(16, 185, 129, 0.12)",
            border: "1px solid rgba(16, 185, 129, 0.35)",
            borderRadius: "12px",
            padding: "0.85rem 1rem",
            marginBottom: "1.25rem",
            fontSize: "0.88rem",
            color: "#6ee7b7",
          }}
        >
          {feedback}
        </div>
      )}

      {loading ? (
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            borderRadius: "16px",
            padding: "3rem",
            textAlign: "center",
            color: "var(--muted)",
          }}
        >
          Loading tickets...
        </div>
      ) : bookings.length === 0 ? (
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            borderRadius: "18px",
            padding: "3rem 1.5rem",
            textAlign: "center",
          }}
        >
          <Ticket size={34} color="#f43f5e" style={{ marginBottom: "0.75rem" }} />
          <h2 style={{ fontSize: "1.2rem", marginBottom: "0.4rem" }}>
            No Bookings Found Yet
          </h2>
          <p style={{ color: "var(--muted)", marginBottom: "1.25rem" }}>
            Pick a movie, choose your favorite seats, and your M-Ticket will
            appear right here.
          </p>
          <Link href="/" className="btn-primary">
            Explore Movies Now Showing
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.35rem" }}>
          {bookings.map((b) => {
            const isCancelled = b.status === "cancelled";
            return (
              <div
                key={b.bookingCode}
                className="ticket-card"
                style={{ opacity: isCancelled ? 0.65 : 1 }}
              >
                <div className="ticket-main">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: "1rem",
                      marginBottom: "1rem",
                    }}
                  >
                    <div>
                      <span
                        className={`pill-tag ${isCancelled ? "" : "hot"}`}
                        style={{ marginBottom: "0.4rem" }}
                      >
                        {b.format} • {b.language}
                      </span>
                      <h2 style={{ fontSize: "1.45rem", fontWeight: 800 }}>
                        {b.movieTitle}
                      </h2>
                      <p style={{ color: "var(--muted)", fontSize: "0.86rem" }}>
                        {b.theatreName}, {b.theatreArea} ({b.city})
                      </p>
                    </div>

                    <span
                      className={`pill-tag ${isCancelled ? "" : "rating"}`}
                      style={
                        isCancelled
                          ? {
                              background: "rgba(244,63,94,0.16)",
                              borderColor: "rgba(244,63,94,0.35)",
                              color: "#fda4af",
                            }
                          : undefined
                      }
                    >
                      {isCancelled ? "Cancelled" : "Confirmed"}
                    </span>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                      gap: "0.85rem",
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid var(--border)",
                      borderRadius: "12px",
                      padding: "0.9rem",
                      marginBottom: "0.95rem",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: "0.7rem", color: "var(--muted)" }}>
                        SHOWTIME
                      </div>
                      <strong style={{ fontSize: "0.88rem" }}>
                        {b.showDate} • {b.showTime}
                      </strong>
                    </div>
                    <div>
                      <div style={{ fontSize: "0.7rem", color: "var(--muted)" }}>
                        SCREEN
                      </div>
                      <strong style={{ fontSize: "0.88rem" }}>{b.screenName}</strong>
                    </div>
                    <div>
                      <div style={{ fontSize: "0.7rem", color: "var(--muted)" }}>
                        SEATS ({b.seats.length})
                      </div>
                      <strong style={{ fontSize: "0.92rem", color: "#fda4af" }}>
                        {b.seats.join(", ")}
                      </strong>
                    </div>
                  </div>

                  {b.snacks.length > 0 && (
                    <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginBottom: "0.75rem" }}>
                      <strong>Snacks:</strong>{" "}
                      {b.snacks.map((s) => `${s.qty}x ${s.name}`).join(", ")}
                    </p>
                  )}

                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "0.75rem",
                      fontSize: "0.86rem",
                      color: "var(--muted)",
                    }}
                  >
                    <span>
                      {b.customerName} ({b.customerEmail}) • Total:{" "}
                      <strong style={{ color: "var(--text)" }}>
                        ₹{b.totalAmount}
                      </strong>
                    </span>

                    {!isCancelled && (
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{
                          padding: "0.45rem 0.85rem",
                          fontSize: "0.8rem",
                          borderColor: "rgba(244,63,94,0.4)",
                          color: "#fda4af",
                        }}
                        disabled={cancellingCode === b.bookingCode}
                        onClick={() => handleCancel(b.bookingCode)}
                      >
                        <Trash2 size={14} />
                        {cancellingCode === b.bookingCode
                          ? "Cancelling..."
                          : "Cancel Ticket"}
                      </button>
                    )}
                  </div>
                </div>

                <div className="ticket-stub">
                  <TicketQR code={b.bookingCode} />
                  <div>
                    <div style={{ fontSize: "0.68rem", color: "var(--muted)" }}>
                      BOOKING CODE
                    </div>
                    <strong style={{ fontSize: "1.05rem", letterSpacing: "0.08em" }}>
                      {b.bookingCode}
                    </strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
