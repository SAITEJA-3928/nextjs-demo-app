"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Clapperboard, MapPin, Ticket } from "lucide-react";
import { CITIES } from "@/lib/seed-data";
import { CityName } from "@/lib/types";
import { useAppContext } from "./CityProvider";

export function Navbar() {
  const pathname = usePathname();
  const { city, setCity, savedBookingCodes, dbStatus } = useAppContext();

  return (
    <header className="navbar">
      <div className="container-wide navbar-inner">
        <div className="navbar-left">
          <Link href="/" className="brand-logo">
            <span className="brand-mark">
              <Clapperboard size={19} />
            </span>
            <span>
              Cine<span className="brand-accent">Pulse</span>
            </span>
          </Link>

          <div className="city-picker" title="Select your city">
            <MapPin size={15} color="#f43f5e" />
            <select
              aria-label="Select City"
              className="city-select"
              value={city}
              onChange={(e) => setCity(e.target.value as CityName)}
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <nav className="nav-links">
          <Link
            href="/"
            className={`nav-link ${pathname === "/" ? "active" : ""}`}
          >
            <Clapperboard size={15} />
            <span>Movies</span>
          </Link>
          <Link
            href="/theatres"
            className={`nav-link ${pathname.startsWith("/theatres") ? "active" : ""}`}
          >
            <Building2 size={15} />
            <span>Theatres</span>
          </Link>
          <Link
            href="/bookings"
            className={`nav-link ${pathname.startsWith("/bookings") ? "active" : ""}`}
          >
            <Ticket size={15} />
            <span>My Tickets</span>
            {savedBookingCodes.length > 0 && (
              <span className="nav-count">{savedBookingCodes.length}</span>
            )}
          </Link>
        </nav>

        <div
          className={`db-pill ${dbStatus?.connected ? "connected" : "demo"}`}
          title={dbStatus?.message || "Checking database connection"}
        >
          <span className="status-dot" />
          <span>
            {dbStatus?.connected ? "MongoDB Live" : "Demo Store"}
          </span>
        </div>
      </div>
    </header>
  );
}
