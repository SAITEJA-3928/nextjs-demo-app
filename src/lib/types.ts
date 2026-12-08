export type CityName =
  | "Hyderabad"
  | "Bengaluru"
  | "Mumbai"
  | "Chennai"
  | "Delhi NCR";

export type SeatTierId = "recliner" | "prime" | "classic";

export interface SeatTierConfig {
  id: SeatTierId;
  label: string;
  price: number;
  rows: string[];
  description: string;
}

export interface CastMember {
  name: string;
  role: string;
}

export interface PosterTheme {
  bgStart: string;
  bgEnd: string;
  accent: string;
  glow: string;
  motif:
    | "eclipse"
    | "cyber"
    | "ocean"
    | "crown"
    | "neon"
    | "horizon"
    | "pulse"
    | "cosmos";
}

export interface Movie {
  _id?: string;
  slug: string;
  title: string;
  tagline: string;
  synopsis: string;
  languages: string[];
  formats: string[];
  genres: string[];
  certificate: string;
  durationMinutes: number;
  releaseDate: string;
  rating: number;
  votes: string;
  director: string;
  cast: CastMember[];
  status: "now_showing" | "coming_soon";
  featured: boolean;
  posterTheme: PosterTheme;
}

export interface Theatre {
  _id?: string;
  slug: string;
  name: string;
  area: string;
  city: CityName;
  address: string;
  amenities: string[];
  screens: number;
}

export interface Showtime {
  _id?: string;
  showId: string;
  movieSlug: string;
  theatreSlug: string;
  city: CityName;
  screenName: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "07:15 PM"
  format: string;
  language: string;
  priceMultiplier: number;
  bookedSeats: string[];
  totalSeats: number;
}

export interface SnackItem {
  id: string;
  name: string;
  description: string;
  price: number;
  tag: string;
  isVeg: boolean;
}

export interface BookedSnack {
  id: string;
  name: string;
  qty: number;
  unitPrice: number;
}

export interface Booking {
  _id?: string;
  bookingCode: string;
  showId: string;
  movieSlug: string;
  movieTitle: string;
  movieCertificate: string;
  language: string;
  format: string;
  theatreName: string;
  theatreArea: string;
  city: CityName;
  screenName: string;
  showDate: string;
  showTime: string;
  seats: string[];
  snacks: BookedSnack[];
  ticketSubtotal: number;
  snacksSubtotal: number;
  convenienceFee: number;
  gst: number;
  totalAmount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: "UPI" | "Card" | "Wallet";
  status: "confirmed" | "cancelled";
  createdAt: string;
}

export interface DbStatusInfo {
  mode: "mongodb" | "memory-fallback";
  connected: boolean;
  databaseName: string;
  message: string;
}
