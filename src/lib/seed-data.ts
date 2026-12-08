import { ALL_SEAT_IDS } from "./seat-layout";
import { CityName, Movie, Showtime, Theatre } from "./types";

export const CITIES: CityName[] = [
  "Hyderabad",
  "Bengaluru",
  "Mumbai",
  "Chennai",
  "Delhi NCR",
];

export function getUpcomingDates(days = 5): {
  date: string;
  dayShort: string;
  dayNum: string;
  monthShort: string;
  label: string;
}[] {
  const result = [];
  const base = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const date = `${yyyy}-${mm}-${dd}`;
    const dayShort = d
      .toLocaleDateString("en-IN", { weekday: "short" })
      .toUpperCase();
    const monthShort = d
      .toLocaleDateString("en-IN", { month: "short" })
      .toUpperCase();
    const label =
      i === 0 ? "Today" : i === 1 ? "Tomorrow" : dayShort;

    result.push({
      date,
      dayShort,
      dayNum: dd,
      monthShort,
      label,
    });
  }
  return result;
}

export const SEED_MOVIES: Movie[] = [
  {
    slug: "garuda-protocol",
    title: "Garuda Protocol",
    tagline: "Beyond the orbit, one signal changes everything.",
    synopsis:
      "When a deep-space defense satellite goes rogue over the Indian Ocean, a disgraced aerospace commander must lead an impossible orbital heist in 72 hours before global communications collapse.",
    languages: ["Telugu", "Hindi", "English", "Tamil"],
    formats: ["IMAX 2D", "Dolby Atmos", "4DX", "2D"],
    genres: ["Action", "Sci-Fi", "Thriller"],
    certificate: "UA 13+",
    durationMinutes: 158,
    releaseDate: "Now Showing",
    rating: 9.4,
    votes: "148.2K",
    director: "Nagendra Varma",
    cast: [
      { name: "Arjun Suryavanshi", role: "Cmdr. Vikram" },
      { name: "Meera Nair", role: "Dr. Ananya Rao" },
      { name: "Raghavendra Sen", role: "Director Iyer" },
      { name: "Elena Vance", role: "Capt. Vance" },
    ],
    status: "now_showing",
    featured: true,
    posterTheme: {
      bgStart: "#0f172a",
      bgEnd: "#4c0519",
      accent: "#f43f5e",
      glow: "#fb7185",
      motif: "eclipse",
    },
  },
  {
    slug: "neon-monsoon",
    title: "Neon Monsoon",
    tagline: "Every raindrop in Hyderabad hides a secret.",
    synopsis:
      "Set against a rain-drenched cyber-noir Hyderabad in 2032, a jazz-loving forensic sound analyst uncovers a citywide financial syndicate encoded inside vinyl records.",
    languages: ["Telugu", "Hindi", "English"],
    formats: ["Dolby Atmos", "Laser 4K", "2D"],
    genres: ["Thriller", "Crime", "Neo-Noir"],
    certificate: "UA 16+",
    durationMinutes: 142,
    releaseDate: "Now Showing",
    rating: 9.1,
    votes: "92.6K",
    director: "Karthik Subbaraju",
    cast: [
      { name: "Siddharth Rao", role: "Inspector Kabir" },
      { name: "Tanya Deshmukh", role: "Zoya" },
      { name: "Prakash Menon", role: "Vardhan" },
    ],
    status: "now_showing",
    featured: true,
    posterTheme: {
      bgStart: "#090d16",
      bgEnd: "#1e1b4b",
      accent: "#22d3ee",
      glow: "#38bdf8",
      motif: "neon",
    },
  },
  {
    slug: "kalki-chronicles-dawn",
    title: "Deccan Horizon",
    tagline: "Empires rise from the dust of forgotten kingdoms.",
    synopsis:
      "An epic historical saga following a fearless strategist and an architect who defend a coastal fortress from an armada using ingenuity, loyalty, and unmatched courage.",
    languages: ["Telugu", "Tamil", "Hindi"],
    formats: ["IMAX 2D", "Dolby Atmos", "2D"],
    genres: ["Action", "Drama", "Epic"],
    certificate: "UA 13+",
    durationMinutes: 171,
    releaseDate: "Now Showing",
    rating: 8.9,
    votes: "210.4K",
    director: "S. R. Rajasekhar",
    cast: [
      { name: "Vikramaditya", role: "Senapati Rudra" },
      { name: "Keerthi Reddy", role: "Princess Avantika" },
      { name: "Nassar Ali", role: "King Pratap" },
    ],
    status: "now_showing",
    featured: true,
    posterTheme: {
      bgStart: "#1c1008",
      bgEnd: "#451a03",
      accent: "#f59e0b",
      glow: "#fbbf24",
      motif: "crown",
    },
  },
  {
    slug: "velvet-express",
    title: "Velvet Express",
    tagline: "One night train. Seven strangers. Zero brakes.",
    synopsis:
      "A high-octane comedy-heist aboard a luxury overnight sleeper train from Mumbai to Goa, where three clueless wedding planners accidentally swap briefcases with international jewel thieves.",
    languages: ["Hindi", "English"],
    formats: ["2D", "Dolby Atmos"],
    genres: ["Comedy", "Thriller"],
    certificate: "UA 13+",
    durationMinutes: 134,
    releaseDate: "Now Showing",
    rating: 8.6,
    votes: "64.1K",
    director: "Zoya Kapoor",
    cast: [
      { name: "Rohan Malhotra", role: "Aarav" },
      { name: "Anika Sharma", role: "Nisha" },
      { name: "Boman Irani Jr.", role: "Inspector D'Souza" },
    ],
    status: "now_showing",
    featured: false,
    posterTheme: {
      bgStart: "#18181b",
      bgEnd: "#4a044e",
      accent: "#e879f9",
      glow: "#f0abfc",
      motif: "pulse",
    },
  },
  {
    slug: "abyssal-signal",
    title: "Abyssal Signal",
    tagline: "At 11,000 meters, silence is louder than thunder.",
    synopsis:
      "A marine robotics crew probing the Mariana Trench intercepts a rhythmic acoustic pulse coming from beneath the ocean crust—forcing a race against crushing pressure and dwindling oxygen.",
    languages: ["English", "Hindi", "Telugu"],
    formats: ["IMAX 2D", "4DX", "Dolby Atmos"],
    genres: ["Sci-Fi", "Thriller"],
    certificate: "UA 13+",
    durationMinutes: 129,
    releaseDate: "Now Showing",
    rating: 8.8,
    votes: "115.0K",
    director: "Marcus Chen",
    cast: [
      { name: "Liam Mercer", role: "Dr. Hayes" },
      { name: "Priya Krishnan", role: "Commander Devika" },
      { name: "Jonas Lind", role: "Kael" },
    ],
    status: "now_showing",
    featured: false,
    posterTheme: {
      bgStart: "#042f2e",
      bgEnd: "#090d16",
      accent: "#14b8a6",
      glow: "#2dd4bf",
      motif: "ocean",
    },
  },
  {
    slug: "madras-melody",
    title: "Madras Melody",
    tagline: "Some songs take a lifetime to finish.",
    synopsis:
      "A heartwarming musical drama about an aging Mylapore classical violinist and a young indie synth producer who bridge generations to save a historic neighborhood concert hall.",
    languages: ["Tamil", "Telugu", "Hindi"],
    formats: ["Dolby Atmos", "2D"],
    genres: ["Drama", "Musical"],
    certificate: "U",
    durationMinutes: 138,
    releaseDate: "Now Showing",
    rating: 9.2,
    votes: "53.7K",
    director: "Vetrimaaran Nathan",
    cast: [
      { name: "Dhanushri", role: "Kavin" },
      { name: "Revathi Sundar", role: "Vidwan Raghavan" },
      { name: "Aishwarya Raj", role: "Meenakshi" },
    ],
    status: "now_showing",
    featured: false,
    posterTheme: {
      bgStart: "#2e1065",
      bgEnd: "#0f172a",
      accent: "#fb923c",
      glow: "#fdba74",
      motif: "horizon",
    },
  },
  {
    slug: "quantum-drift",
    title: "Quantum Drift",
    tagline: "Speed bends time. Memory bends reality.",
    synopsis:
      "An underground Formula-E test driver discovers his prototype neural visor replays 12 seconds into the future—putting him in the crosshairs of rival aerospace titans.",
    languages: ["English", "Hindi", "Tamil"],
    formats: ["4DX", "IMAX 2D", "Laser 4K"],
    genres: ["Action", "Sci-Fi"],
    certificate: "UA 16+",
    durationMinutes: 146,
    releaseDate: "Coming Next Friday",
    rating: 9.0,
    votes: "41.8K Interested",
    director: "Aria Takahashi",
    cast: [
      { name: "Devon Brooks", role: "Kenji" },
      { name: "Sana Ali", role: "Maya" },
    ],
    status: "coming_soon",
    featured: false,
    posterTheme: {
      bgStart: "#09090b",
      bgEnd: "#064e3b",
      accent: "#10b981",
      glow: "#34d399",
      motif: "cyber",
    },
  },
  {
    slug: "starlight-over-ladakh",
    title: "Starlight Over Ladakh",
    tagline: "Under the clearest sky on Earth, two worlds collide.",
    synopsis:
      "An astrophysicist stationed at Hanle Observatory and a documentary filmmaker stranded by an early blizzard discover unexpected warmth across a week without cell signal.",
    languages: ["Hindi", "English"],
    formats: ["2D", "Dolby Atmos"],
    genres: ["Drama", "Romance"],
    certificate: "U",
    durationMinutes: 126,
    releaseDate: "Coming Soon",
    rating: 8.7,
    votes: "29.3K Interested",
    director: "Imtiaz Roy",
    cast: [
      { name: "Ishaan Verma", role: "Kabir" },
      { name: "Tara Gill", role: "Naina" },
    ],
    status: "coming_soon",
    featured: false,
    posterTheme: {
      bgStart: "#020617",
      bgEnd: "#1e3a8a",
      accent: "#818cf8",
      glow: "#a5b4fc",
      motif: "cosmos",
    },
  },
];

export const SEED_THEATRES: Theatre[] = [
  // Hyderabad
  {
    slug: "amb-cinemas-gachibowli",
    name: "AMB Cinemas: Gachibowli",
    area: "Gachibowli, Kondapur",
    city: "Hyderabad",
    address: "Sarath City Capital Mall, Gachibowli, Hyderabad",
    amenities: ["M-Ticket", "Dolby Atmos", "Laser 4K", "Gourmet F&B", "Recliner"],
    screens: 7,
  },
  {
    slug: "prasads-multiplex-imax",
    name: "Prasads Multiplex: PCX Screen",
    area: "Necklace Road, Khairatabad",
    city: "Hyderabad",
    address: "NTR Gardens, Necklace Road, Hyderabad",
    amenities: ["M-Ticket", "PCX Large Format", "Dolby Atmos", "Food Court"],
    screens: 6,
  },
  {
    slug: "pvr-icon-hitech",
    name: "PVR ICON: Hitech City",
    area: "Madhapur, Hitech City",
    city: "Hyderabad",
    address: "Next Galleria Mall, Hitech City, Hyderabad",
    amenities: ["M-Ticket", "IMAX 2D", "4DX", "Recliner", "F&B"],
    screens: 8,
  },
  // Bengaluru
  {
    slug: "pvr-imax-orion",
    name: "PVR IMAX: Orion Mall",
    area: "Rajajinagar",
    city: "Bengaluru",
    address: "Orion Mall, Brigade Gateway, Bengaluru",
    amenities: ["M-Ticket", "IMAX 2D", "Dolby Atmos", "Recliner"],
    screens: 11,
  },
  {
    slug: "inox-garuda-magrath",
    name: "INOX Insignia: Garuda Mall",
    area: "MG Road",
    city: "Bengaluru",
    address: "Garuda Mall, Magrath Road, Bengaluru",
    amenities: ["M-Ticket", "Laser 4K", "Gourmet F&B", "Recliner"],
    screens: 5,
  },
  // Mumbai
  {
    slug: "pvr-maison-jio",
    name: "PVR Maison: Jio World Drive",
    area: "Bandra Kurla Complex",
    city: "Mumbai",
    address: "Jio World Drive, BKC, Mumbai",
    amenities: ["M-Ticket", "IMAX 2D", "Dolby Atmos", "Luxury Lounge"],
    screens: 6,
  },
  {
    slug: "inox-laserplex-nariman",
    name: "INOX Laserplex: CR2",
    area: "Nariman Point",
    city: "Mumbai",
    address: "CR2 Mall, Nariman Point, Mumbai",
    amenities: ["M-Ticket", "Laser 4K", "4DX", "F&B"],
    screens: 4,
  },
  // Chennai
  {
    slug: "sathyam-cinemas-royapettah",
    name: "SPI Sathyam Cinemas",
    area: "Royapettah",
    city: "Chennai",
    address: "8 Thiruvika Road, Royapettah, Chennai",
    amenities: ["M-Ticket", "Dolby Atmos", "Signature Popcorn", "Laser 4K"],
    screens: 6,
  },
  {
    slug: "pvr-palazzo-vadapalani",
    name: "PVR Palazzo: Nexus Vijaya",
    area: "Vadapalani",
    city: "Chennai",
    address: "Nexus Vijaya Mall, Vadapalani, Chennai",
    amenities: ["M-Ticket", "IMAX 2D", "4DX", "Recliner"],
    screens: 9,
  },
  // Delhi NCR
  {
    slug: "pvr-directors-cut-vasant",
    name: "PVR Director's Cut: Ambience",
    area: "Vasant Kunj",
    city: "Delhi NCR",
    address: "Ambience Mall, Vasant Kunj, New Delhi",
    amenities: ["M-Ticket", "Dolby Atmos", "Recliner", "Butler Service"],
    screens: 7,
  },
  {
    slug: "inox-imax-cyberhub",
    name: "PVR IMAX: DLF CyberHub",
    area: "Gurugram",
    city: "Delhi NCR",
    address: "DLF CyberCity, Gurugram, Delhi NCR",
    amenities: ["M-Ticket", "IMAX 2D", "4DX", "Gourmet F&B"],
    screens: 8,
  },
];

function deterministicBookedSeats(seedStr: string, ratio: number): string[] {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  const result: string[] = [];
  const total = ALL_SEAT_IDS.length;
  const targetCount = Math.floor(total * ratio);
  for (let i = 0; i < total && result.length < targetCount; i++) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const idx = hash % total;
    const seat = ALL_SEAT_IDS[idx];
    if (!result.includes(seat)) {
      result.push(seat);
    }
  }
  return result;
}

const SHOW_SLOTS = [
  { time: "10:15 AM", screen: "Audi 1 • IMAX", multiplier: 1.25, fill: 0.22 },
  { time: "01:30 PM", screen: "Audi 3 • Dolby Atmos", multiplier: 1.0, fill: 0.38 },
  { time: "04:45 PM", screen: "Audi 2 • Laser 4K", multiplier: 1.05, fill: 0.56 },
  { time: "07:30 PM", screen: "Audi 1 • IMAX", multiplier: 1.3, fill: 0.72 },
  { time: "10:40 PM", screen: "Audi 4 • 4DX", multiplier: 1.2, fill: 0.34 },
];

export function generateSeedShowtimes(): Showtime[] {
  const dates = getUpcomingDates(5);
  const nowShowing = SEED_MOVIES.filter((m) => m.status === "now_showing");
  const showtimes: Showtime[] = [];

  for (const dateObj of dates) {
    for (const theatre of SEED_THEATRES) {
      for (let mIdx = 0; mIdx < nowShowing.length; mIdx++) {
        const movie = nowShowing[mIdx];
        // Pick 3 showtimes per movie per theatre per day so lists stay snappy & realistic
        for (let sIdx = 0; sIdx < 3; sIdx++) {
          const slot = SHOW_SLOTS[(mIdx + sIdx) % SHOW_SLOTS.length];
          const format = movie.formats[sIdx % movie.formats.length];
          const language =
            theatre.city === "Hyderabad" && movie.languages.includes("Telugu")
              ? "Telugu"
              : theatre.city === "Chennai" && movie.languages.includes("Tamil")
                ? "Tamil"
                : movie.languages[0];

          const showId = `${movie.slug}__${theatre.slug}__${dateObj.date}__${sIdx}`;
          const bookedSeats = deterministicBookedSeats(
            showId,
            slot.fill * (dateObj.label === "Today" ? 1 : 0.45)
          );

          showtimes.push({
            showId,
            movieSlug: movie.slug,
            theatreSlug: theatre.slug,
            city: theatre.city,
            screenName: slot.screen,
            date: dateObj.date,
            time: slot.time,
            format,
            language,
            priceMultiplier: slot.multiplier,
            bookedSeats,
            totalSeats: ALL_SEAT_IDS.length,
          });
        }
      }
    }
  }

  return showtimes;
}
