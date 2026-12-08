"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { CITIES } from "@/lib/seed-data";
import { CityName, DbStatusInfo } from "@/lib/types";

interface CityContextValue {
  city: CityName;
  setCity: (city: CityName) => void;
  savedBookingCodes: string[];
  addSavedBookingCode: (code: string) => void;
  dbStatus: DbStatusInfo | null;
  refreshHealth: () => Promise<void>;
}

const CityContext = createContext<CityContextValue | null>(null);

export function CityProvider({ children }: { children: React.ReactNode }) {
  const [city, setCityState] = useState<CityName>("Hyderabad");
  const [savedBookingCodes, setSavedBookingCodes] = useState<string[]>([]);
  const [dbStatus, setDbStatus] = useState<DbStatusInfo | null>(null);

  const refreshHealth = async () => {
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.database) {
          setDbStatus(data.database);
        }
      }
    } catch {
      // Ignore transient network failures during initial hydration
    }
  };

  useEffect(() => {
    const storedCity = localStorage.getItem("cinepulse_city") as CityName | null;
    if (storedCity && CITIES.includes(storedCity)) {
      setCityState(storedCity);
    }

    try {
      const rawCodes = localStorage.getItem("cinepulse_bookings");
      if (rawCodes) {
        const parsed = JSON.parse(rawCodes);
        if (Array.isArray(parsed)) {
          setSavedBookingCodes(parsed);
        }
      }
    } catch {
      // ignore invalid JSON
    }

    refreshHealth();
  }, []);

  const setCity = (nextCity: CityName) => {
    setCityState(nextCity);
    localStorage.setItem("cinepulse_city", nextCity);
  };

  const addSavedBookingCode = (code: string) => {
    const normalized = code.trim().toUpperCase();
    setSavedBookingCodes((prev) => {
      const next = Array.from(new Set([normalized, ...prev])).slice(0, 20);
      localStorage.setItem("cinepulse_bookings", JSON.stringify(next));
      return next;
    });
  };

  return (
    <CityContext.Provider
      value={{
        city,
        setCity,
        savedBookingCodes,
        addSavedBookingCode,
        dbStatus,
        refreshHealth,
      }}
    >
      {children}
    </CityContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(CityContext);
  if (!ctx) {
    throw new Error("useAppContext must be used within CityProvider");
  }
  return ctx;
}
