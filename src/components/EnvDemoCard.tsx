"use client";

import { useState } from "react";

interface ApiStatusResponse {
  ok: boolean;
  environment: string;
  serverGreeting: string;
  secretConfigured: boolean;
  timestamp: string;
}

export function EnvDemoCard() {
  const [data, setData] = useState<ApiStatusResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clientAppName = process.env.NEXT_PUBLIC_APP_NAME || "Not set";
  const clientEnv = process.env.NEXT_PUBLIC_ENVIRONMENT || "development";
  const clientSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  async function checkServerEnv() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/status");
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json: ApiStatusResponse = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch /api/status");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid">
      <section className="card">
        <h2>Client-Side Env (`NEXT_PUBLIC_*`)</h2>
        <div className="kv-list">
          <div className="kv-row">
            <span className="kv-key">NEXT_PUBLIC_APP_NAME</span>
            <span className="kv-val">{clientAppName}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">NEXT_PUBLIC_ENVIRONMENT</span>
            <span className="kv-val">{clientEnv}</span>
          </div>
          <div className="kv-row">
            <span className="kv-key">NEXT_PUBLIC_SITE_URL</span>
            <span className="kv-val">{clientSiteUrl}</span>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>Server-Side Env (`/api/status`)</h2>
        <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
          Server-only secrets (like <code>SERVER_GREETING</code> and{" "}
          <code>DEMO_API_SECRET</code>) stay hidden from browser JS and run inside
          Vercel Serverless Functions.
        </p>

        <button className="btn" onClick={checkServerEnv} disabled={loading}>
          {loading ? "Checking..." : "Test Server API & Env"}
        </button>

        {error && (
          <div className="code-box" style={{ color: "#f87171" }}>
            Error: {error}
          </div>
        )}

        {data && (
          <pre className="code-box">{JSON.stringify(data, null, 2)}</pre>
        )}
      </section>
    </div>
  );
}
