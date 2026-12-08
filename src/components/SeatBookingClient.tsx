"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Coffee,
  CreditCard,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Ticket,
  Wallet,
} from "lucide-react";
import {
  calculateOrderTotals,
  getRowColumns,
  getSeatPrice,
  SEAT_TIERS,
  SNACK_MENU,
} from "@/lib/seat-layout";
import { Booking, Movie, Showtime, Theatre } from "@/lib/types";
import { useAppContext } from "./CityProvider";
import { TicketQR } from "./TicketQR";

interface SeatBookingClientProps {
  initialShowtime: Showtime;
  movie: Movie;
  theatre: Theatre;
}

export function SeatBookingClient({
  initialShowtime,
  movie,
  theatre,
}: SeatBookingClientProps) {
  const { addSavedBookingCode } = useAppContext();

  const [showtime, setShowtime] = useState<Showtime>(initialShowtime);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [snackQty, setSnackQty] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "Card" | "Wallet">(
    "UPI"
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const bookedSet = useMemo(
    () => new Set(showtime.bookedSeats),
    [showtime.bookedSeats]
  );

  const selectedSnacks = useMemo(
    () =>
      SNACK_MENU.filter((s) => (snackQty[s.id] || 0) > 0).map((s) => ({
        id: s.id,
        name: s.name,
        qty: snackQty[s.id] || 0,
        unitPrice: s.price,
      })),
    [snackQty]
  );

  const totals = useMemo(
    () =>
      calculateOrderTotals(
        selectedSeats,
        showtime.priceMultiplier,
        selectedSnacks
      ),
    [selectedSeats, showtime.priceMultiplier, selectedSnacks]
  );

  const toggleSeat = (seatId: string) => {
    if (bookedSet.has(seatId)) return;
    setErrorMsg(null);
    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) {
        return prev.filter((s) => s !== seatId);
      }
      if (prev.length >= 8) {
        setErrorMsg("You can book up to 8 seats per transaction.");
        return prev;
      }
      return [...prev, seatId];
    });
  };

  const autoPickSeats = (count: number) => {
    setErrorMsg(null);
    const preferredRows = ["C", "D", "B", "E", "F", "G", "H", "A"];
    for (const row of preferredRows) {
      const cols = getRowColumns(row);
      for (let i = 0; i <= cols.length - count; i++) {
        const slice = cols.slice(i, i + count);
        // Ensure contiguous numbers (avoid splitting across aisle if possible)
        const isContiguous = slice.every(
          (col, idx) => idx === 0 || col === slice[idx - 1] + 1
        );
        if (!isContiguous) continue;
        const candidate = slice.map((c) => `${row}${c}`);
        if (candidate.every((s) => !bookedSet.has(s))) {
          setSelectedSeats(candidate);
          return;
        }
      }
    }
    setErrorMsg(`Could not find ${count} adjacent seats together.`);
  };

  const updateSnack = (id: string, delta: number) => {
    setSnackQty((prev) => {
      const next = Math.max(0, Math.min(10, (prev[id] || 0) + delta));
      return { ...prev, [id]: next };
    });
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (selectedSeats.length === 0) {
      setErrorMsg("Please select at least 1 seat from the theatre map.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          showId: showtime.showId,
          seats: selectedSeats,
          snacks: selectedSnacks.map((s) => ({ id: s.id, qty: s.qty })),
          customerName,
          customerEmail,
          customerPhone,
          paymentMethod,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || "Booking failed. Please try again.");
        // Refresh live showtime seats in case of conflict
        const freshRes = await fetch(
          `/api/showtimes/${encodeURIComponent(showtime.showId)}`,
          { cache: "no-store" }
        );
        if (freshRes.ok) {
          const freshData = await freshRes.json();
          if (freshData.showtime) {
            setShowtime(freshData.showtime);
            setSelectedSeats((prev) =>
              prev.filter((s) => !freshData.showtime.bookedSeats.includes(s))
            );
          }
        }
        return;
      }

      addSavedBookingCode(data.booking.bookingCode);
      setConfirmedBooking(data.booking);
    } catch {
      setErrorMsg("Network error while confirming booking.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <main className="container-wide" style={{ paddingTop: "2rem" }}>
        <div
          style={{
            maxWidth: "820px",
            margin: "0 auto",
            display: "flex",
            flexDirection: "column",
            gap: "1.5rem",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.85rem",
              background: "rgba(16, 185, 129, 0.12)",
              border: "1px solid rgba(16, 185, 129, 0.35)",
              borderRadius: "16px",
              padding: "1.1rem 1.35rem",
            }}
          >
            <CheckCircle2 size={28} color="#34d399" />
            <div>
              <h1 style={{ fontSize: "1.25rem", fontWeight: 700 }}>
                Booking Confirmed! Your M-Ticket is Ready
              </h1>
              <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>
                Show this QR pass at {confirmedBooking.theatreName} entrance.
              </p>
            </div>
          </div>

          <div className="ticket-card">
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
                  <span className="pill-tag hot" style={{ marginBottom: "0.45rem" }}>
                    {confirmedBooking.format} • {confirmedBooking.language}
                  </span>
                  <h2 style={{ fontSize: "1.55rem", fontWeight: 800 }}>
                    {confirmedBooking.movieTitle}
                  </h2>
                  <p style={{ color: "var(--muted)", fontSize: "0.88rem" }}>
                    {confirmedBooking.theatreName} ({confirmedBooking.city})
                  </p>
                </div>
                <span className="pill-tag">{confirmedBooking.movieCertificate}</span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                  gap: "0.85rem",
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid var(--border)",
                  borderRadius: "12px",
                  padding: "0.95rem",
                  marginBottom: "1rem",
                }}
              >
                <div>
                  <div style={{ fontSize: "0.7rem", color: "var(--muted)" }}>
                    DATE & TIME
                  </div>
                  <strong style={{ fontSize: "0.9rem" }}>
                    {confirmedBooking.showDate} • {confirmedBooking.showTime}
                  </strong>
                </div>
                <div>
                  <div style={{ fontSize: "0.7rem", color: "var(--muted)" }}>
                    SCREEN
                  </div>
                  <strong style={{ fontSize: "0.9rem" }}>
                    {confirmedBooking.screenName}
                  </strong>
                </div>
                <div>
                  <div style={{ fontSize: "0.7rem", color: "var(--muted)" }}>
                    SEATS ({confirmedBooking.seats.length})
                  </div>
                  <strong style={{ fontSize: "0.95rem", color: "#fda4af" }}>
                    {confirmedBooking.seats.join(", ")}
                  </strong>
                </div>
              </div>

              {confirmedBooking.snacks.length > 0 && (
                <div style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginBottom: "0.75rem" }}>
                  <strong>F&B Combos: </strong>
                  {confirmedBooking.snacks
                    .map((s) => `${s.qty}x ${s.name}`)
                    .join(", ")}
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: "0.88rem",
                  color: "var(--muted)",
                }}
              >
                <span>
                  Guest: <strong style={{ color: "var(--text)" }}>{confirmedBooking.customerName}</strong>
                </span>
                <span>
                  Paid ({confirmedBooking.paymentMethod}):{" "}
                  <strong style={{ color: "#34d399", fontSize: "1.05rem" }}>
                    ₹{confirmedBooking.totalAmount}
                  </strong>
                </span>
              </div>
            </div>

            <div className="ticket-stub">
              <TicketQR code={confirmedBooking.bookingCode} />
              <div>
                <div style={{ fontSize: "0.7rem", color: "var(--muted)" }}>
                  BOOKING ID
                </div>
                <strong style={{ fontSize: "1.1rem", letterSpacing: "0.08em" }}>
                  {confirmedBooking.bookingCode}
                </strong>
              </div>
              <span className="pill-tag rating">Confirmed M-Ticket</span>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem" }}>
            <Link href="/bookings" className="btn-primary">
              <Ticket size={16} />
              View All My Tickets
            </Link>
            <Link href="/" className="btn-secondary">
              Book Another Movie
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container-wide" style={{ paddingTop: "1.35rem" }}>
      {/* Header Bar */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "1rem",
          paddingBottom: "1rem",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div>
          <Link
            href={`/movies/${movie.slug}`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.35rem",
              fontSize: "0.82rem",
              color: "var(--muted)",
              marginBottom: "0.35rem",
            }}
          >
            <ArrowLeft size={14} />
            Change showtime
          </Link>
          <h1 style={{ fontSize: "1.45rem", fontWeight: 800 }}>
            {movie.title}{" "}
            <span className="pill-tag" style={{ verticalAlign: "middle", marginLeft: "0.35rem" }}>
              {movie.certificate}
            </span>
          </h1>
          <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)", marginTop: "0.15rem" }}>
            {theatre.name}, {theatre.area} • {showtime.date} at{" "}
            <strong style={{ color: "#fda4af" }}>{showtime.time}</strong> •{" "}
            {showtime.screenName} ({showtime.format})
          </p>
        </div>

        {/* Quick Auto-Pick Seats */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
          <span style={{ fontSize: "0.78rem", color: "var(--muted)", marginRight: "0.2rem" }}>
            <Sparkles size={13} style={{ display: "inline", marginRight: "3px" }} />
            Quick Pick:
          </span>
          {[1, 2, 3, 4].map((n) => (
            <button
              key={n}
              type="button"
              className="filter-chip"
              onClick={() => autoPickSeats(n)}
            >
              {n} {n === 1 ? "Seat" : "Seats"}
            </button>
          ))}
        </div>
      </div>

      <div className="booking-layout">
        {/* Left: Seat Arena + Snacks */}
        <div>
          <div className="seat-arena">
            {/* Curved Screen */}
            <div className="screen-arc-wrap">
              <svg width="340" height="28" viewBox="0 0 340 28" fill="none">
                <path
                  d="M12 24 Q170 2 328 24"
                  stroke="url(#screenGlow)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="screenGlow" x1="0" y1="0" x2="340" y2="0">
                    <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.2" />
                    <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.2" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="screen-label">All eyes this way please!</span>
            </div>

            {/* Seat Tiers */}
            {SEAT_TIERS.map((tier) => {
              const samplePrice = getSeatPrice(
                `${tier.rows[0]}1`,
                showtime.priceMultiplier
              );
              return (
                <div key={tier.id} className="tier-block">
                  <div className="tier-header">
                    <span>
                      <strong>{tier.label}</strong> — {tier.description}
                    </span>
                    <strong style={{ color: "#fda4af" }}>₹{samplePrice}</strong>
                  </div>

                  {tier.rows.map((row) => {
                    const cols = getRowColumns(row);
                    return (
                      <div key={row} className="seat-row">
                        <span className="row-label">{row}</span>
                        {cols.map((col, idx) => {
                          const seatId = `${row}${col}`;
                          const isBooked = bookedSet.has(seatId);
                          const isSelected = selectedSeats.includes(seatId);
                          const addAisle =
                            idx > 0 && col - cols[idx - 1] > 1
                              ? true
                              : col === 7 && cols[idx - 1] === 6;

                          return (
                            <React.Fragment key={seatId}>
                              {addAisle && <span className="seat-aisle" />}
                              <button
                                type="button"
                                disabled={isBooked}
                                onClick={() => toggleSeat(seatId)}
                                title={
                                  isBooked
                                    ? `${seatId} — Occupied`
                                    : `${seatId} — ₹${samplePrice}`
                                }
                                className={`seat-btn ${
                                  tier.id === "recliner" ? "recliner" : ""
                                } ${isBooked ? "booked" : ""} ${
                                  isSelected ? "selected" : ""
                                }`}
                              >
                                {col}
                              </button>
                            </React.Fragment>
                          );
                        })}
                        <span className="row-label">{row}</span>
                      </div>
                    );
                  })}
                </div>
              );
            })}

            <div className="seat-legend">
              <span className="legend-item">
                <span className="legend-box" /> Available
              </span>
              <span className="legend-item">
                <span className="legend-box recliner" /> Recliner
              </span>
              <span className="legend-item">
                <span className="legend-box selected" /> Selected
              </span>
              <span className="legend-item">
                <span className="legend-box booked" /> Sold Out
              </span>
            </div>
          </div>

          {/* Food & Beverages Add-ons */}
          <section style={{ marginTop: "1.75rem" }}>
            <h2
              style={{
                fontSize: "1.12rem",
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                gap: "0.45rem",
              }}
            >
              <Coffee size={18} color="#f43f5e" />
              Grab a Bite! (Delivered to your seat)
            </h2>
            <div className="snacks-grid">
              {SNACK_MENU.map((item) => {
                const qty = snackQty[item.id] || 0;
                return (
                  <div key={item.id} className="snack-card">
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                        <span
                          style={{
                            width: 9,
                            height: 9,
                            borderRadius: 2,
                            background: item.isVeg ? "#10b981" : "#ef4444",
                            display: "inline-block",
                          }}
                          title={item.isVeg ? "Veg" : "Non-Veg"}
                        />
                        <strong style={{ fontSize: "0.88rem" }}>{item.name}</strong>
                      </div>
                      <p style={{ fontSize: "0.75rem", color: "var(--muted)", margin: "0.2rem 0" }}>
                        {item.description}
                      </p>
                      <strong style={{ fontSize: "0.86rem", color: "#fda4af" }}>
                        ₹{item.price}
                      </strong>
                    </div>

                    <div className="qty-control">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateSnack(item.id, -1)}
                        aria-label={`Remove ${item.name}`}
                      >
                        -
                      </button>
                      <span style={{ minWidth: "16px", textAlign: "center", fontSize: "0.85rem", fontWeight: 700 }}>
                        {qty}
                      </span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateSnack(item.id, 1)}
                        aria-label={`Add ${item.name}`}
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Order Summary & Instant Checkout */}
        <aside>
          <form className="summary-card" onSubmit={handleCheckout}>
            <h2 style={{ fontSize: "1.12rem", fontWeight: 800 }}>
              Booking Summary
            </h2>

            <div
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                padding: "0.75rem",
              }}
            >
              <div style={{ fontSize: "0.74rem", color: "var(--muted)", marginBottom: "0.35rem" }}>
                SELECTED SEATS ({selectedSeats.length}/8)
              </div>
              {selectedSeats.length === 0 ? (
                <div style={{ fontSize: "0.84rem", color: "var(--muted)" }}>
                  Tap seats on the map to begin
                </div>
              ) : (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                  {selectedSeats.map((s) => (
                    <span key={s} className="pill-tag hot">
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
              <div className="summary-line">
                <span>Tickets ({selectedSeats.length})</span>
                <span>₹{totals.ticketSubtotal}</span>
              </div>
              {totals.snacksSubtotal > 0 && (
                <div className="summary-line">
                  <span>Food & Beverages</span>
                  <span>₹{totals.snacksSubtotal}</span>
                </div>
              )}
              <div className="summary-line">
                <span>Convenience Fee</span>
                <span>₹{totals.convenienceFee}</span>
              </div>
              <div className="summary-line">
                <span>GST (18% on fee)</span>
                <span>₹{totals.gst}</span>
              </div>
              <div className="summary-total">
                <span>Total Payable</span>
                <span style={{ color: "#34d399" }}>₹{totals.totalAmount}</span>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="guest-name">Full Name</label>
              <input
                id="guest-name"
                required
                className="text-input"
                placeholder="e.g. Sai Teja"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="guest-email">Email (for M-Ticket lookup)</label>
              <input
                id="guest-email"
                type="email"
                required
                className="text-input"
                placeholder="you@example.com"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="guest-phone">Mobile Number</label>
              <input
                id="guest-phone"
                type="tel"
                className="text-input"
                placeholder="+91 98765 43210"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label>Payment Mode</label>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.45rem" }}>
                {(
                  [
                    { id: "UPI", Icon: Smartphone },
                    { id: "Card", Icon: CreditCard },
                    { id: "Wallet", Icon: Wallet },
                  ] as const
                ).map(({ id, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    className={`filter-chip ${paymentMethod === id ? "active" : ""}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.3rem",
                      borderRadius: "8px",
                      padding: "0.48rem",
                    }}
                    onClick={() => setPaymentMethod(id)}
                  >
                    <Icon size={13} />
                    {id}
                  </button>
                ))}
              </div>
            </div>

            {errorMsg && (
              <div
                style={{
                  background: "rgba(244, 63, 94, 0.14)",
                  border: "1px solid rgba(244, 63, 94, 0.4)",
                  borderRadius: "10px",
                  padding: "0.65rem 0.85rem",
                  fontSize: "0.82rem",
                  color: "#fda4af",
                }}
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary"
              disabled={submitting || selectedSeats.length === 0}
              style={{ width: "100%", padding: "0.88rem" }}
            >
              {submitting
                ? "Locking Seats & Confirming..."
                : `Pay ₹${totals.totalAmount} & Book`}
            </button>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.4rem",
                fontSize: "0.74rem",
                color: "var(--muted)",
              }}
            >
              <ShieldCheck size={14} color="#34d399" />
              Atomic seat reservation powered by Node.js & MongoDB
            </div>
          </form>
        </aside>
      </div>
    </main>
  );
}
