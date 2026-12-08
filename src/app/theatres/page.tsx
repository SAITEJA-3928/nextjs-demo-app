"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, MapPin, MonitorPlay, Ticket } from "lucide-react";
import { useAppContext } from "@/components/CityProvider";
import { Theatre } from "@/lib/types";

export default function TheatresPage() {
  const { city } = useAppContext();
  const [theatres, setTheatres] = useState<Theatre[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAllCities, setShowAllCities] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const url = showAllCities
          ? "/api/theatres"
          : `/api/theatres?city=${encodeURIComponent(city)}`;
        const res = await fetch(url, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) setTheatres(data.theatres || []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [city, showAllCities]);

  return (
    <main className="container-wide" style={{ paddingTop: "2rem" }}>
      <div className="section-header">
        <div>
          <h1
            className="section-title"
            style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}
          >
            <Building2 size={24} color="#f43f5e" />
            {showAllCities ? "All Partner Multiplexes" : `Cinemas in ${city}`}
          </h1>
          <p className="section-sub">
            IMAX, PCX Large Format, Dolby Atmos, and 4DX screens across India
          </p>
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={() => setShowAllCities((prev) => !prev)}
        >
          {showAllCities ? `Show Only ${city}` : "View All Cities"}
        </button>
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
          Loading multiplexes...
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: "1.25rem",
          }}
        >
          {theatres.map((theatre) => (
            <div
              key={theatre.slug}
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                borderRadius: "16px",
                padding: "1.35rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.85rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem" }}>
                <div>
                  <h2 style={{ fontSize: "1.1rem", fontWeight: 700 }}>
                    {theatre.name}
                  </h2>
                  <p style={{ fontSize: "0.82rem", color: "var(--muted)", marginTop: "0.2rem" }}>
                    <MapPin size={12} style={{ display: "inline", marginRight: "4px" }} />
                    {theatre.area}, {theatre.city}
                  </p>
                </div>
                <span className="pill-tag" style={{ flexShrink: 0 }}>
                  <MonitorPlay size={12} />
                  {theatre.screens} Screens
                </span>
              </div>

              <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                {theatre.address}
              </p>

              <div className="amenities-row">
                {theatre.amenities.map((am) => (
                  <span key={am} className="amenity-chip">
                    {am}
                  </span>
                ))}
              </div>

              <Link
                href="/"
                className="btn-secondary"
                style={{ marginTop: "auto", width: "100%" }}
              >
                <Ticket size={15} />
                Browse Movies Playing Here
              </Link>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
