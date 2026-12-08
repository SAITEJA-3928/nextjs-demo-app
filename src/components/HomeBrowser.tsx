"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Database,
  Film,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  Ticket,
} from "lucide-react";
import { DbStatusInfo, Movie } from "@/lib/types";
import { useAppContext } from "./CityProvider";
import { MoviePoster } from "./MoviePoster";

interface HomeBrowserProps {
  initialMovies: Movie[];
  initialDbStatus: DbStatusInfo;
}

const LANGUAGES = ["All", "Telugu", "Hindi", "English", "Tamil"];
const FORMATS = ["All", "IMAX 2D", "Dolby Atmos", "4DX", "2D"];

export function HomeBrowser({
  initialMovies,
  initialDbStatus,
}: HomeBrowserProps) {
  const { city, dbStatus, refreshHealth } = useAppContext();
  const [movies, setMovies] = useState<Movie[]>(initialMovies);
  const [search, setSearch] = useState("");
  const [selectedLang, setSelectedLang] = useState("All");
  const [selectedFormat, setSelectedFormat] = useState("All");
  const [heroIdx, setHeroIdx] = useState(0);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);

  const featuredMovies = useMemo(
    () => movies.filter((m) => m.featured && m.status === "now_showing"),
    [movies]
  );

  const activeHero =
    featuredMovies[heroIdx % Math.max(featuredMovies.length, 1)] || movies[0];

  const filteredMovies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return movies.filter((m) => {
      if (selectedLang !== "All" && !m.languages.includes(selectedLang)) {
        return false;
      }
      if (selectedFormat !== "All" && !m.formats.includes(selectedFormat)) {
        return false;
      }
      if (q) {
        const hit =
          m.title.toLowerCase().includes(q) ||
          m.genres.some((g) => g.toLowerCase().includes(q)) ||
          m.languages.some((l) => l.toLowerCase().includes(q)) ||
          m.cast.some((c) => c.name.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [movies, search, selectedLang, selectedFormat]);

  const nowShowing = filteredMovies.filter((m) => m.status === "now_showing");
  const comingSoon = filteredMovies.filter((m) => m.status === "coming_soon");

  const activeDb = dbStatus || initialDbStatus;

  const handleReseed = async () => {
    setSeeding(true);
    setSeedMessage(null);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const data = await res.json();
      if (data.ok) {
        const moviesRes = await fetch("/api/movies", { cache: "no-store" });
        const moviesData = await moviesRes.json();
        if (moviesData.movies) {
          setMovies(moviesData.movies);
        }
        await refreshHealth();
        setSeedMessage(
          `Seeded ${data.movies} movies, ${data.theatres} theatres & ${data.showtimes} showtimes (${data.mode}).`
        );
      } else {
        setSeedMessage(data.error || "Seed failed.");
      }
    } catch {
      setSeedMessage("Could not reach /api/seed.");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <main className="container-wide">
      {/* Hero Spotlight */}
      {activeHero && (
        <section className="hero-section">
          <div className="hero-card">
            <div>
              <div className="hero-badge-row">
                <span className="pill-tag hot">
                  <Sparkles size={13} />
                  Trending in {city}
                </span>
                <span className="pill-tag rating">
                  <Star size={12} fill="#34d399" color="#34d399" />
                  {activeHero.rating.toFixed(1)}/10 • {activeHero.votes}
                </span>
                <span className="pill-tag">{activeHero.certificate}</span>
              </div>

              <h1 className="hero-title">{activeHero.title}</h1>
              <p className="hero-tagline">{activeHero.tagline}</p>
              <p className="hero-synopsis">{activeHero.synopsis}</p>

              <div className="hero-meta-row">
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                  <Clock size={14} />
                  {Math.floor(activeHero.durationMinutes / 60)}h{" "}
                  {activeHero.durationMinutes % 60}m
                </span>
                <span>{activeHero.genres.join(" • ")}</span>
                <span>{activeHero.languages.join(", ")}</span>
              </div>

              <div className="hero-actions">
                <Link
                  href={`/movies/${activeHero.slug}`}
                  className="btn-primary"
                >
                  <Ticket size={17} />
                  Book Tickets in {city}
                </Link>
                <Link
                  href="/theatres"
                  className="btn-secondary"
                >
                  Explore Theatres
                </Link>
              </div>

              {featuredMovies.length > 1 && (
                <div className="hero-dots" role="tablist" aria-label="Featured Movies">
                  {featuredMovies.map((fm, idx) => (
                    <button
                      key={fm.slug}
                      type="button"
                      aria-label={`Spotlight ${fm.title}`}
                      className={`hero-dot ${idx === heroIdx % featuredMovies.length ? "active" : ""}`}
                      onClick={() => setHeroIdx(idx)}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="hero-poster-wrap">
              <Link
                href={`/movies/${activeHero.slug}`}
                className="hero-poster-frame"
              >
                <MoviePoster movie={activeHero} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Search & Filter Toolbar */}
      <section className="toolbar-panel" aria-label="Search and filter movies">
        <div className="search-row">
          <div className="search-input-wrap">
            <Search size={17} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search movies, genres, actors, or languages..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {(search || selectedLang !== "All" || selectedFormat !== "All") && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setSearch("");
                setSelectedLang("All");
                setSelectedFormat("All");
              }}
            >
              Reset Filters
            </button>
          )}
        </div>

        <div className="filter-groups">
          <div className="chip-scroll">
            <span className="filter-label">Language</span>
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                className={`filter-chip ${selectedLang === lang ? "active" : ""}`}
                onClick={() => setSelectedLang(lang)}
              >
                {lang}
              </button>
            ))}
          </div>

          <div className="chip-scroll">
            <span className="filter-label">Format</span>
            {FORMATS.map((fmt) => (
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
      </section>

      {/* Now Showing Section */}
      <section>
        <div className="section-header">
          <div>
            <h2 className="section-title">Now Showing in {city}</h2>
            <p className="section-sub">
              Select a movie to browse live showtimes and interactive seat maps
            </p>
          </div>
          <span className="pill-tag">
            <Film size={13} />
            {nowShowing.length} Movies
          </span>
        </div>

        {nowShowing.length === 0 ? (
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              borderRadius: "16px",
              padding: "2.5rem",
              textAlign: "center",
              color: "var(--muted)",
              marginBottom: "2.5rem",
            }}
          >
            No movies matched your filter. Try clearing the language or format
            chips.
          </div>
        ) : (
          <div className="movies-grid">
            {nowShowing.map((movie) => (
              <Link
                key={movie.slug}
                href={`/movies/${movie.slug}`}
                className="movie-card"
              >
                <div className="movie-poster-box">
                  <MoviePoster movie={movie} />
                </div>
                <div className="movie-card-body">
                  <h3 className="movie-card-title">{movie.title}</h3>
                  <p className="movie-card-meta">
                    {movie.genres.join(" / ")} •{" "}
                    {Math.floor(movie.durationMinutes / 60)}h{" "}
                    {movie.durationMinutes % 60}m
                  </p>
                  <p className="movie-card-meta">
                    {movie.languages.join(", ")}
                  </p>
                  <div className="movie-card-tags">
                    {movie.formats.slice(0, 3).map((fmt) => (
                      <span key={fmt} className="mini-tag">
                        {fmt}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Coming Soon Section */}
      {comingSoon.length > 0 && (
        <section style={{ marginBottom: "3rem" }}>
          <div className="section-header">
            <div>
              <h2 className="section-title">Coming Soon</h2>
              <p className="section-sub">
                Upcoming theatrical releases opening soon on CinePulse
              </p>
            </div>
          </div>

          <div className="movies-grid">
            {comingSoon.map((movie) => (
              <Link
                key={movie.slug}
                href={`/movies/${movie.slug}`}
                className="movie-card"
              >
                <div className="movie-poster-box">
                  <MoviePoster movie={movie} />
                </div>
                <div className="movie-card-body">
                  <h3 className="movie-card-title">{movie.title}</h3>
                  <p className="movie-card-meta" style={{ color: "#fda4af" }}>
                    {movie.releaseDate}
                  </p>
                  <p className="movie-card-meta">
                    {movie.genres.join(" / ")} • {movie.languages.join(", ")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Full-Stack MongoDB & Vercel Status Card */}
      <section
        style={{
          background: "var(--bg-elevated)",
          border: "1px solid var(--border)",
          borderRadius: "18px",
          padding: "1.35rem 1.5rem",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: "0.85rem" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              background: activeDb.connected
                ? "rgba(16, 185, 129, 0.14)"
                : "rgba(245, 158, 11, 0.14)",
              color: activeDb.connected ? "#34d399" : "#fbbf24",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <Database size={19} />
          </div>
          <div>
            <strong style={{ fontSize: "0.96rem" }}>
              {activeDb.connected
                ? `MongoDB Atlas Connected (${activeDb.databaseName})`
                : "Interactive Demo Store Active — Connect MongoDB Anytime"}
            </strong>
            <p style={{ fontSize: "0.82rem", color: "var(--muted)", marginTop: "0.2rem" }}>
              {activeDb.connected
                ? "All showtimes, seat locks, and M-Tickets are persisted in MongoDB."
                : "Set MONGODB_URI in .env.local or Vercel Environment Variables to persist bookings in MongoDB Atlas."}
            </p>
            {seedMessage && (
              <p style={{ fontSize: "0.8rem", color: "#6ee7b7", marginTop: "0.35rem" }}>
                {seedMessage}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={handleReseed}
          disabled={seeding}
        >
          <RefreshCw size={15} className={seeding ? "spin" : ""} />
          {seeding ? "Seeding..." : "Refresh / Re-seed Shows"}
        </button>
      </section>
    </main>
  );
}
