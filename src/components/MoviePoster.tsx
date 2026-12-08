import React from "react";
import { Star } from "lucide-react";
import { Movie } from "@/lib/types";

interface MoviePosterProps {
  movie: Movie;
  compact?: boolean;
}

export function MoviePoster({ movie, compact = false }: MoviePosterProps) {
  const { bgStart, bgEnd, accent, glow, motif } = movie.posterTheme;
  const gradId = `grad-${movie.slug}`;
  const glowId = `glow-${movie.slug}`;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        aspectRatio: "2 / 3",
        background: `linear-gradient(155deg, ${bgStart} 0%, ${bgEnd} 100%)`,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: compact ? "0.75rem" : "1rem",
        userSelect: "none",
      }}
    >
      {/* Bespoke Atmospheric SVG Artwork */}
      <svg
        viewBox="0 0 300 450"
        preserveAspectRatio="xMidYMid slice"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
      >
        <defs>
          <radialGradient id={glowId} cx="50%" cy="42%" r="55%">
            <stop offset="0%" stopColor={glow} stopOpacity="0.45" />
            <stop offset="65%" stopColor={accent} stopOpacity="0.12" />
            <stop offset="100%" stopColor={bgEnd} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={glow} stopOpacity="0.85" />
            <stop offset="100%" stopColor={accent} stopOpacity="0.15" />
          </linearGradient>
        </defs>

        <rect width="300" height="450" fill={`url(#${glowId})`} />

        {motif === "eclipse" && (
          <>
            <circle cx="150" cy="180" r="82" fill="none" stroke={glow} strokeWidth="2.5" strokeOpacity="0.7" />
            <circle cx="150" cy="180" r="64" fill="#07090e" stroke={accent} strokeWidth="1.5" />
            <path d="M40 245 Q150 130 260 245" fill="none" stroke={glow} strokeWidth="1.5" strokeOpacity="0.45" />
            <circle cx="210" cy="128" r="4" fill="#fff" fillOpacity="0.85" />
          </>
        )}

        {motif === "neon" && (
          <>
            <line x1="35" y1="60" x2="35" y2="310" stroke={accent} strokeWidth="2" strokeOpacity="0.35" />
            <line x1="75" y1="90" x2="75" y2="290" stroke={glow} strokeWidth="1.5" strokeOpacity="0.5" />
            <rect x="92" y="115" width="116" height="116" rx="18" fill="none" stroke={`url(#${gradId})`} strokeWidth="2.5" transform="rotate(14 150 173)" />
            <circle cx="150" cy="173" r="36" fill={accent} fillOpacity="0.22" stroke={glow} strokeWidth="1.5" />
          </>
        )}

        {motif === "crown" && (
          <>
            <polygon points="150,82 188,162 240,126 218,225 82,225 60,126 112,162" fill={accent} fillOpacity="0.2" stroke={glow} strokeWidth="2" />
            <circle cx="150" cy="182" r="90" fill="none" stroke={accent} strokeWidth="1" strokeDasharray="5 6" strokeOpacity="0.5" />
          </>
        )}

        {motif === "pulse" && (
          <>
            <path d="M20 190 L80 190 L105 130 L138 245 L168 155 L195 205 L220 190 L280 190" fill="none" stroke={glow} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="150" cy="190" r="78" fill="none" stroke={accent} strokeWidth="1.2" strokeOpacity="0.45" />
          </>
        )}

        {motif === "ocean" && (
          <>
            <circle cx="150" cy="175" r="74" fill="none" stroke={glow} strokeWidth="1.5" strokeOpacity="0.6" />
            <circle cx="150" cy="175" r="48" fill="none" stroke={accent} strokeWidth="1.5" strokeDasharray="4 4" />
            <path d="M0 245 Q75 215 150 245 T300 245" fill="none" stroke={glow} strokeWidth="2" strokeOpacity="0.5" />
            <path d="M0 270 Q75 240 150 270 T300 270" fill="none" stroke={accent} strokeWidth="1.5" strokeOpacity="0.35" />
          </>
        )}

        {motif === "horizon" && (
          <>
            <circle cx="150" cy="190" r="68" fill={`url(#${gradId})`} fillOpacity="0.35" />
            <line x1="20" y1="228" x2="280" y2="228" stroke={glow} strokeWidth="2" />
            <line x1="55" y1="244" x2="245" y2="244" stroke={accent} strokeWidth="1.2" strokeOpacity="0.6" />
          </>
        )}

        {motif === "cyber" && (
          <>
            <polygon points="150,88 228,133 228,223 150,268 72,223 72,133" fill="none" stroke={glow} strokeWidth="2" strokeOpacity="0.7" />
            <polygon points="150,115 204,146 204,210 150,241 96,210 96,146" fill={accent} fillOpacity="0.14" stroke={accent} strokeWidth="1.5" />
          </>
        )}

        {motif === "cosmos" && (
          <>
            <ellipse cx="150" cy="180" rx="108" ry="34" fill="none" stroke={glow} strokeWidth="1.5" transform="rotate(-22 150 180)" />
            <circle cx="150" cy="180" r="42" fill={accent} fillOpacity="0.28" stroke={glow} strokeWidth="1.5" />
            <circle cx="72" cy="105" r="2.5" fill="#fff" />
            <circle cx="235" cy="95" r="2" fill="#fff" />
            <circle cx="220" cy="245" r="3" fill={glow} />
          </>
        )}

        {/* Bottom cinematic vignette */}
        <linearGradient id={`vig-${movie.slug}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="40%" stopColor="#080a0f" stopOpacity="0" />
          <stop offset="100%" stopColor="#080a0f" stopOpacity="0.94" />
        </linearGradient>
        <rect width="300" height="450" fill={`url(#vig-${movie.slug})`} />
      </svg>

      {/* Top Badges */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "0.4rem",
        }}
      >
        <span
          style={{
            fontSize: "0.68rem",
            fontWeight: 700,
            padding: "0.2rem 0.5rem",
            borderRadius: "6px",
            background: "rgba(8, 10, 15, 0.72)",
            border: "1px solid rgba(255,255,255,0.16)",
            color: "#e2e8f0",
            backdropFilter: "blur(6px)",
          }}
        >
          {movie.certificate}
        </span>

        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.25rem",
            fontSize: "0.72rem",
            fontWeight: 700,
            padding: "0.22rem 0.52rem",
            borderRadius: "999px",
            background: "rgba(8, 10, 15, 0.78)",
            border: "1px solid rgba(244, 63, 94, 0.45)",
            color: "#fda4af",
          }}
        >
          <Star size={11} fill="#f43f5e" color="#f43f5e" />
          {movie.rating.toFixed(1)}
        </span>
      </div>

      {/* Bottom Key-Art Title */}
      <div style={{ position: "relative", zIndex: 2 }}>
        <div
          style={{
            fontSize: "0.64rem",
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: glow,
            marginBottom: "0.28rem",
          }}
        >
          {movie.formats[0]} • {movie.genres[0]}
        </div>
        <div
          style={{
            fontFamily: "var(--font-display), sans-serif",
            fontSize: compact ? "1.1rem" : "1.35rem",
            fontWeight: 700,
            lineHeight: 1.12,
            letterSpacing: "-0.02em",
            color: "#ffffff",
            textShadow: "0 4px 18px rgba(0,0,0,0.8)",
          }}
        >
          {movie.title}
        </div>
        {!compact && (
          <div
            style={{
              fontSize: "0.72rem",
              color: "#cbd5e1",
              marginTop: "0.3rem",
              opacity: 0.9,
            }}
          >
            {movie.votes} Votes
          </div>
        )}
      </div>
    </div>
  );
}
