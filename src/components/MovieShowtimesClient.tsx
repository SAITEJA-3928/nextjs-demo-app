"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { getUpcomingDates } from "@/lib/seed-data";
import { Movie, Showtime, Theatre } from "@/lib/types";
import { useAppContext } from "./CityProvider";
import { MoviePoster } from "./MoviePoster";

interface MovieShowtimesClientProps {
  movie: Movie;
}

export function MovieShowtimesClient({ movie }: MovieShowtimesClientProps) {
  const { city } = useAppContext();
  const dates = useMemo(() => getUpcomingDates(5), []);
  const [selectedDate, setSelectedDate] = useState(dates[0].date);
  const [selectedFormat, setSelectedFormat] = useState("All");
  const [theatres, setTheatres] = useState<Theatre[]>([]);
  const [showtimes, setShowtimes] = useState<Showtime[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/movies/${movie.slug}?city=${encodeURIComponent(city)}&date=${selectedDate}`,
          { cache: "no-store" }
        );
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) {
            setTheatres(data.theatres || []);
            setShowtimes(data.showtimes || []);
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [movie.slug, city, selectedDate]);

  const filteredShowtimes = useMemo(() => {
    if (selectedFormat === "All") return showtimes;
    return showtimes.filter((s) => s.format === selectedFormat);
  }, [showtimes, selectedFormat]);

  return (
    <div>
      {/* Movie Hero Banner */}
      <section className="detail-banner">
        <div className="container-wide">
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              color: "var(--muted)",
              fontSize: "0.86rem",
              marginBottom: "1.25rem",
            }}
          >
            <ArrowLeft size={15} />
            Back to all movies
          </Link>

          <div className="detail-grid">
            <div className="detail-poster">
              <MoviePoster movie={movie} compact />
            </div>

            <div>
              <div className="hero-badge-row">
                <span className="pill-tag rating">
                  <Star size={12} fill="#34d399" color="#34d399" />
                  {movie.rating.toFixed(1)}/10 ({movie.votes})
                </span>
                <span className="pill-tag">{movie.certificate}</span>
                <span className="pill-tag">{movie.releaseDate}</span>
              </div>

              <h1 className="hero-title" style={{ marginBottom: "0.4rem" }}>
                {movie.title}
              </h1>
              <p className="hero-tagline">{movie.tagline}</p>
              <p className="hero-synopsis">{movie.synopsis}</p>

              <div className="hero-meta-row" style={{ marginBottom: "1rem" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                  <Clock size={14} />
                  {Math.floor(movie.durationMinutes / 60)}h{" "}
                  {movie.durationMinutes % 60}m
                </span>
                <span>{movie.genres.join(" • ")}</span>
                <span>Languages: {movie.languages.join(", ")}</span>
                <span>Director: {movie.director}</span>
              </div>

              {/* Cast */}
              <div style={{ marginTop: "1.2rem" }}>
                <div
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    color: "var(--muted)",
                    marginBottom: "0.55rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.4rem",
                  }}
                >
                  <Users size={13} />
                  Starring
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
                  {movie.cast.map((actor) => (
                    <div
                      key={actor.name}
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid var(--border)",
                        borderRadius: "10px",
                        padding: "0.45rem 0.75rem",
                        fontSize: "0.82rem",
                      }}
                    >
                      <strong>{actor.name}</strong>
                      <div style={{ fontSize: "0.72rem", color: "var(--muted)" }}>
                        as {actor.role}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Showtimes Section */}
      <section className="container-wide" style={{ paddingTop: "1.75rem" }}>
        {movie.status === "coming_soon" ? (
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-strong)",
              borderRadius: "18px",
              padding: "2.25rem",
              textAlign: "center",
            }}
          >
            <Sparkles size={28} color="#f43f5e" style={{ marginBottom: "0.65rem" }} />
            <h2 style={{ fontSize: "1.35rem", marginBottom: "0.4rem" }}>
              Advance Bookings Open Soon
            </h2>
            <p style={{ color: "var(--muted)", maxWidth: "52ch", margin: "0 auto 1.25rem" }}>
              {movie.title} is scheduled for theatrical release ({movie.releaseDate}).
              Check out other blockbusters currently playing in {city}!
            </p>
            <Link href="/" className="btn-primary">
              Browse Now Showing
            </Link>
          </div>
        ) : (
          <>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1rem",
              }}
            >
              <div>
                <h2 className="section-title" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Calendar size={20} color="#f43f5e" />
                  Select Showtime in {city}
                </h2>
                <p className="section-sub">
                  Pick a date and tap a showtime to open the live seat map
                </p>
              </div>

              <div className="chip-scroll">
                <span className="filter-label">Format</span>
                {["All", ...movie.formats].map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    className={`filter-chip ${selectedFormat === fmt ? "active" : ""}`}
                    onClick={() => setSelectedFormat(fmt)}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            {/* Date Strip */}
            <div className="date-strip">
              {dates.map((d) => (
                <button
                  key={d.date}
                  type="button"
                  className={`date-pill ${selectedDate === d.date ? "active" : ""}`}
                  onClick={() => setSelectedDate(d.date)}
                >
                  <span className="date-day">{d.label}</span>
                  <span className="date-num">{d.dayNum}</span>
                  <span className="date-day">{d.monthShort}</span>
                </button>
              ))}
            </div>

            {/* Legend */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "1.25rem",
                fontSize: "0.78rem",
                color: "var(--muted)",
                marginBottom: "1rem",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#34d399" }} />
                Available
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#fbbf24" }} />
                Fast Filling
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#fb7185" }} />
                Almost Full
              </span>
            </div>

            {loading ? (
              <div
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  borderRadius: "16px",
                  padding: "2.5rem",
                  textAlign: "center",
                  color: "var(--muted)",
                }}
              >
                Loading live showtimes for {city}...
              </div>
            ) : (
              <div className="theatres-list">
                {theatres.map((theatre) => {
                  const tShows = filteredShowtimes.filter(
                    (s) => s.theatreSlug === theatre.slug
                  );
                  if (tShows.length === 0) return null;

                  return (
                    <div key={theatre.slug} className="theatre-card">
                      <div>
                        <h3 className="theatre-name">{theatre.name}</h3>
                        <p className="theatre-area">
                          <MapPin
                            size={12}
                            style={{ display: "inline", marginRight: "4px" }}
                          />
                          {theatre.area}, {theatre.city}
                        </p>
                        <div className="amenities-row">
                          {theatre.amenities.map((am) => (
                            <span key={am} className="amenity-chip">
                              {am}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="showtime-grid">
                        {tShows.map((show) => {
                          const occupancy =
                            show.bookedSeats.length / Math.max(show.totalSeats, 1);
                          const statusClass =
                            occupancy >= 0.72
                              ? "almost-full"
                              : occupancy >= 0.45
                                ? "fast-filling"
                                : "";

                          return (
                            <Link
                              key={show.showId}
                              href={`/book/${encodeURIComponent(show.showId)}`}
                              className={`showtime-btn ${statusClass}`}
                            >
                              <span className="showtime-time">{show.time}</span>
                              <span className="showtime-format">
                                {show.format} • {show.language}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
