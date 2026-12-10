import crypto from "crypto";
import { Db } from "mongodb";
import { getMongoDb } from "./mongodb";
import {
  ALL_SEAT_IDS,
  calculateOrderTotals,
  SNACK_MENU,
} from "./seat-layout";
import {
  generateSeedShowtimes,
  getUpcomingDates,
  SEED_MOVIES,
  SEED_THEATRES,
} from "./seed-data";
import {
  BookedSnack,
  Booking,
  CityName,
  DbStatusInfo,
  Movie,
  Showtime,
  Theatre,
} from "./types";

interface MemoryState {
  movies: Movie[];
  theatres: Theatre[];
  showtimes: Showtime[];
  bookings: Booking[];
  seeded: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var _cinePulseMemory: MemoryState | undefined;
  // eslint-disable-next-line no-var
  var _cinePulseMongoSeededDate: string | undefined;
}

function getMemoryStore(): MemoryState {
  const today = getUpcomingDates(1)[0].date;
  if (!global._cinePulseMemory || !global._cinePulseMemory.seeded) {
    global._cinePulseMemory = {
      movies: structuredClone(SEED_MOVIES),
      theatres: structuredClone(SEED_THEATRES),
      showtimes: generateSeedShowtimes(),
      bookings: [],
      seeded: true,
    };
  } else {
    const hasToday = global._cinePulseMemory.showtimes.some(
      (s) => s.date === today
    );
    if (!hasToday) {
      global._cinePulseMemory.showtimes = generateSeedShowtimes();
    }
  }
  return global._cinePulseMemory;
}

async function ensureMongoSeeded(db: Db, forceReset = false): Promise<void> {
  const today = getUpcomingDates(1)[0].date;
  if (!forceReset && global._cinePulseMongoSeededDate === today) {
    return;
  }

  const moviesCol = db.collection<Movie>("movies");
  const theatresCol = db.collection<Theatre>("theatres");
  const showtimesCol = db.collection<Showtime>("showtimes");
  const bookingsCol = db.collection<Booking>("bookings");

  await Promise.all([
    moviesCol.createIndex({ slug: 1 }, { unique: true }),
    theatresCol.createIndex({ slug: 1 }, { unique: true }),
    showtimesCol.createIndex({ showId: 1 }, { unique: true }),
    showtimesCol.createIndex({ movieSlug: 1, city: 1, date: 1 }),
    bookingsCol.createIndex({ bookingCode: 1 }, { unique: true }),
    bookingsCol.createIndex({ customerEmail: 1 }),
  ]);

  if (forceReset) {
    await Promise.all([
      moviesCol.deleteMany({}),
      theatresCol.deleteMany({}),
      showtimesCol.deleteMany({}),
    ]);
  }

  const movieCount = await moviesCol.countDocuments();
  if (movieCount === 0) {
    await moviesCol.insertMany(SEED_MOVIES.map((m) => ({ ...m })));
  }

  const theatreCount = await theatresCol.countDocuments();
  if (theatreCount === 0) {
    await theatresCol.insertMany(SEED_THEATRES.map((t) => ({ ...t })));
  }

  const todayShowCount = await showtimesCol.countDocuments({ date: today });
  if (todayShowCount === 0) {
    const generated = generateSeedShowtimes();
    for (const s of generated) {
      await showtimesCol.updateOne(
        { showId: s.showId },
        { $setOnInsert: s },
        { upsert: true }
      );
    }
  }

  global._cinePulseMongoSeededDate = today;
}

function stripId<T extends { _id?: unknown }>(doc: T): Omit<T, "_id"> {
  const { _id, ...rest } = doc;
  void _id;
  return rest;
}

export async function getDbStatus(): Promise<DbStatusInfo> {
  const { db, error } = await getMongoDb();
  if (!db) {
    return {
      mode: "memory-fallback",
      connected: false,
      databaseName: process.env.MONGODB_DB || "cinepulse",
      message: error || "Running in demo memory mode",
    };
  }
  try {
    await db.command({ ping: 1 });
    return {
      mode: "mongodb",
      connected: true,
      databaseName: db.databaseName,
      message: `Connected to MongoDB (${db.databaseName})`,
    };
  } catch (err) {
    return {
      mode: "memory-fallback",
      connected: false,
      databaseName: process.env.MONGODB_DB || "cinepulse",
      message:
        err instanceof Error ? err.message : "MongoDB ping failed",
    };
  }
}

export async function reseedDatabase(): Promise<{
  mode: "mongodb" | "memory-fallback";
  movies: number;
  theatres: number;
  showtimes: number;
}> {
  const { db } = await getMongoDb();
  if (db) {
    await ensureMongoSeeded(db, true);
    const [movies, theatres, showtimes] = await Promise.all([
      db.collection("movies").countDocuments(),
      db.collection("theatres").countDocuments(),
      db.collection("showtimes").countDocuments(),
    ]);
    return { mode: "mongodb", movies, theatres, showtimes };
  }

  global._cinePulseMemory = undefined;
  const mem = getMemoryStore();
  return {
    mode: "memory-fallback",
    movies: mem.movies.length,
    theatres: mem.theatres.length,
    showtimes: mem.showtimes.length,
  };
}

export async function listMovies(filters?: {
  q?: string;
  language?: string;
  genre?: string;
  format?: string;
  status?: "now_showing" | "coming_soon";
}): Promise<{ movies: Movie[]; dbStatus: DbStatusInfo }> {
  const { db } = await getMongoDb();
  let allMovies: Movie[];

  if (db) {
    await ensureMongoSeeded(db);
    const docs = await db.collection<Movie>("movies").find({}).toArray();
    allMovies = docs.map((d) => stripId(d) as Movie);
  } else {
    allMovies = getMemoryStore().movies;
  }

  let filtered = allMovies;
  if (filters?.status) {
    filtered = filtered.filter((m) => m.status === filters.status);
  }
  if (filters?.language && filters.language !== "All") {
    filtered = filtered.filter((m) =>
      m.languages.includes(filters.language!)
    );
  }
  if (filters?.genre && filters.genre !== "All") {
    filtered = filtered.filter((m) => m.genres.includes(filters.genre!));
  }
  if (filters?.format && filters.format !== "All") {
    filtered = filtered.filter((m) => m.formats.includes(filters.format!));
  }
  if (filters?.q?.trim()) {
    const q = filters.q.trim().toLowerCase();
    filtered = filtered.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.genres.some((g) => g.toLowerCase().includes(q)) ||
        m.languages.some((l) => l.toLowerCase().includes(q)) ||
        m.cast.some((c) => c.name.toLowerCase().includes(q))
    );
  }

  const dbStatus = await getDbStatus();
  return { movies: filtered, dbStatus };
}

export async function getMovieDetails(
  slug: string,
  options?: { city?: CityName; date?: string }
): Promise<{
  movie: Movie | null;
  theatres: Theatre[];
  showtimes: Showtime[];
}> {
  const { db } = await getMongoDb();
  const city = options?.city || "Hyderabad";
  const date = options?.date || getUpcomingDates(1)[0].date;

  if (db) {
    await ensureMongoSeeded(db);
    const [movieDoc, theatreDocs, showDocs] = await Promise.all([
      db.collection<Movie>("movies").findOne({ slug }),
      db.collection<Theatre>("theatres").find({ city }).toArray(),
      db
        .collection<Showtime>("showtimes")
        .find({ movieSlug: slug, city, date })
        .toArray(),
    ]);

    return {
      movie: movieDoc ? (stripId(movieDoc) as Movie) : null,
      theatres: theatreDocs.map((t) => stripId(t) as Theatre),
      showtimes: showDocs.map((s) => stripId(s) as Showtime),
    };
  }

  const mem = getMemoryStore();
  const movie = mem.movies.find((m) => m.slug === slug) || null;
  const theatres = mem.theatres.filter((t) => t.city === city);
  const showtimes = mem.showtimes.filter(
    (s) => s.movieSlug === slug && s.city === city && s.date === date
  );
  return { movie, theatres, showtimes };
}

export async function listTheatres(city?: CityName): Promise<Theatre[]> {
  const { db } = await getMongoDb();
  const query = city ? { city } : {};
  if (db) {
    await ensureMongoSeeded(db);
    const docs = await db.collection<Theatre>("theatres").find(query).toArray();
    return docs.map((d) => stripId(d) as Theatre);
  }
  const mem = getMemoryStore();
  return city ? mem.theatres.filter((t) => t.city === city) : mem.theatres;
}

export async function getShowtimeBundle(showId: string): Promise<{
  showtime: Showtime | null;
  movie: Movie | null;
  theatre: Theatre | null;
}> {
  const { db } = await getMongoDb();
  if (db) {
    await ensureMongoSeeded(db);
    const showDoc = await db
      .collection<Showtime>("showtimes")
      .findOne({ showId });
    if (!showDoc) {
      return { showtime: null, movie: null, theatre: null };
    }
    const [movieDoc, theatreDoc] = await Promise.all([
      db.collection<Movie>("movies").findOne({ slug: showDoc.movieSlug }),
      db.collection<Theatre>("theatres").findOne({ slug: showDoc.theatreSlug }),
    ]);
    return {
      showtime: stripId(showDoc) as Showtime,
      movie: movieDoc ? (stripId(movieDoc) as Movie) : null,
      theatre: theatreDoc ? (stripId(theatreDoc) as Theatre) : null,
    };
  }

  const mem = getMemoryStore();
  const showtime = mem.showtimes.find((s) => s.showId === showId) || null;
  if (!showtime) return { showtime: null, movie: null, theatre: null };
  const movie = mem.movies.find((m) => m.slug === showtime.movieSlug) || null;
  const theatre =
    mem.theatres.find((t) => t.slug === showtime.theatreSlug) || null;
  return { showtime, movie, theatre };
}

export interface CreateBookingInput {
  showId: string;
  seats: string[];
  snacks: { id: string; qty: number }[];
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: "UPI" | "Card" | "Wallet";
}

export async function createBooking(
  input: CreateBookingInput
): Promise<{ ok: true; booking: Booking } | { ok: false; error: string; status: number }> {
  const uniqueSeats = Array.from(
    new Set(input.seats.map((s) => s.trim().toUpperCase()))
  );

  if (uniqueSeats.length === 0 || uniqueSeats.length > 8) {
    return {
      ok: false,
      error: "Please select between 1 and 8 seats.",
      status: 400,
    };
  }

  const invalidSeat = uniqueSeats.find((s) => !ALL_SEAT_IDS.includes(s));
  if (invalidSeat) {
    return {
      ok: false,
      error: `Invalid seat ID: ${invalidSeat}`,
      status: 400,
    };
  }

  if (!input.customerName.trim() || !input.customerEmail.trim()) {
    return {
      ok: false,
      error: "Name and email are required to issue an M-Ticket.",
      status: 400,
    };
  }

  const bookedSnacks: BookedSnack[] = [];
  for (const reqSnack of input.snacks || []) {
    if (reqSnack.qty > 0 && reqSnack.qty <= 10) {
      const item = SNACK_MENU.find((s) => s.id === reqSnack.id);
      if (item) {
        bookedSnacks.push({
          id: item.id,
          name: item.name,
          qty: reqSnack.qty,
          unitPrice: item.price,
        });
      }
    }
  }

  const bookingCode = `CP-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const { db } = await getMongoDb();

  if (db) {
    await ensureMongoSeeded(db);
    const showtimesCol = db.collection<Showtime>("showtimes");
    const bookingsCol = db.collection<Booking>("bookings");

    // Atomic seat lock: only succeeds if NONE of uniqueSeats are already in bookedSeats
    const updatedShow = await showtimesCol.findOneAndUpdate(
      {
        showId: input.showId,
        bookedSeats: { $nin: uniqueSeats },
      },
      {
        $push: { bookedSeats: { $each: uniqueSeats } },
      },
      { returnDocument: "after" }
    );

    if (!updatedShow) {
      const existingShow = await showtimesCol.findOne({ showId: input.showId });
      if (!existingShow) {
        return { ok: false, error: "Showtime not found.", status: 404 };
      }
      const conflict = uniqueSeats.filter((s) =>
        existingShow.bookedSeats.includes(s)
      );
      return {
        ok: false,
        error: `Seats ${conflict.join(", ")} were just booked by another guest. Please pick different seats.`,
        status: 409,
      };
    }

    const [movieDoc, theatreDoc] = await Promise.all([
      db.collection<Movie>("movies").findOne({ slug: updatedShow.movieSlug }),
      db
        .collection<Theatre>("theatres")
        .findOne({ slug: updatedShow.theatreSlug }),
    ]);

    const totals = calculateOrderTotals(
      uniqueSeats,
      updatedShow.priceMultiplier,
      bookedSnacks
    );

    const booking: Booking = {
      bookingCode,
      showId: updatedShow.showId,
      movieSlug: updatedShow.movieSlug,
      movieTitle: movieDoc?.title || updatedShow.movieSlug,
      movieCertificate: movieDoc?.certificate || "UA 13+",
      language: updatedShow.language,
      format: updatedShow.format,
      theatreName: theatreDoc?.name || updatedShow.theatreSlug,
      theatreArea: theatreDoc?.area || "",
      city: updatedShow.city,
      screenName: updatedShow.screenName,
      showDate: updatedShow.date,
      showTime: updatedShow.time,
      seats: uniqueSeats,
      snacks: bookedSnacks,
      ...totals,
      customerName: input.customerName.trim(),
      customerEmail: input.customerEmail.trim().toLowerCase(),
      customerPhone: input.customerPhone.trim(),
      paymentMethod: input.paymentMethod || "UPI",
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };

    await bookingsCol.insertOne({ ...booking });
    return { ok: true, booking };
  }

  // Memory fallback path
  const mem = getMemoryStore();
  const show = mem.showtimes.find((s) => s.showId === input.showId);
  if (!show) {
    return { ok: false, error: "Showtime not found.", status: 404 };
  }
  const conflict = uniqueSeats.filter((s) => show.bookedSeats.includes(s));
  if (conflict.length > 0) {
    return {
      ok: false,
      error: `Seats ${conflict.join(", ")} are already booked.`,
      status: 409,
    };
  }
  show.bookedSeats.push(...uniqueSeats);

  const movie = mem.movies.find((m) => m.slug === show.movieSlug);
  const theatre = mem.theatres.find((t) => t.slug === show.theatreSlug);
  const totals = calculateOrderTotals(
    uniqueSeats,
    show.priceMultiplier,
    bookedSnacks
  );

  const booking: Booking = {
    bookingCode,
    showId: show.showId,
    movieSlug: show.movieSlug,
    movieTitle: movie?.title || show.movieSlug,
    movieCertificate: movie?.certificate || "UA 13+",
    language: show.language,
    format: show.format,
    theatreName: theatre?.name || show.theatreSlug,
    theatreArea: theatre?.area || "",
    city: show.city,
    screenName: show.screenName,
    showDate: show.date,
    showTime: show.time,
    seats: uniqueSeats,
    snacks: bookedSnacks,
    ...totals,
    customerName: input.customerName.trim(),
    customerEmail: input.customerEmail.trim().toLowerCase(),
    customerPhone: input.customerPhone.trim(),
    paymentMethod: input.paymentMethod || "UPI",
    status: "confirmed",
    createdAt: new Date().toISOString(),
  };

  mem.bookings.unshift(booking);
  return { ok: true, booking };
}

export async function listBookings(query?: {
  email?: string;
  bookingCode?: string;
  codes?: string[];
}): Promise<Booking[]> {
  const { db } = await getMongoDb();
  const filter: Record<string, unknown> = {};

  if (query?.bookingCode) {
    filter.bookingCode = query.bookingCode.trim().toUpperCase();
  } else if (query?.email) {
    filter.customerEmail = query.email.trim().toLowerCase();
  } else if (query?.codes && query.codes.length > 0) {
    filter.bookingCode = { $in: query.codes };
  }

  if (db) {
    await ensureMongoSeeded(db);
    const docs = await db
      .collection<Booking>("bookings")
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(25)
      .toArray();
    return docs.map((d) => stripId(d) as Booking);
  }

  const mem = getMemoryStore();
  let items = mem.bookings;
  if (query?.bookingCode) {
    const code = query.bookingCode.trim().toUpperCase();
    items = items.filter((b) => b.bookingCode === code);
  } else if (query?.email) {
    const email = query.email.trim().toLowerCase();
    items = items.filter((b) => b.customerEmail === email);
  } else if (query?.codes && query.codes.length > 0) {
    items = items.filter((b) => query.codes!.includes(b.bookingCode));
  }
  return items.slice(0, 25);
}

export async function getBookingByCode(
  bookingCode: string
): Promise<Booking | null> {
  const code = bookingCode.trim().toUpperCase();
  const { db } = await getMongoDb();
  if (db) {
    await ensureMongoSeeded(db);
    const doc = await db
      .collection<Booking>("bookings")
      .findOne({ bookingCode: code });
    return doc ? (stripId(doc) as Booking) : null;
  }
  return (
    getMemoryStore().bookings.find((b) => b.bookingCode === code) || null
  );
}

export async function listShowtimesForCity(
  city: CityName,
  date?: string
): Promise<Showtime[]> {
  const targetDate = date || getUpcomingDates(1)[0].date;
  const { db } = await getMongoDb();
  if (db) {
    await ensureMongoSeeded(db);
    const docs = await db
      .collection<Showtime>("showtimes")
      .find({ city, date: targetDate })
      .toArray();
    return docs.map((d) => stripId(d) as Showtime);
  }
  return getMemoryStore().showtimes.filter(
    (s) => s.city === city && s.date === targetDate
  );
}

export async function cancelBooking(
  bookingCode: string
): Promise<{ ok: boolean; booking?: Booking; error?: string }> {
  const code = bookingCode.trim().toUpperCase();
  const { db } = await getMongoDb();

  if (db) {
    await ensureMongoSeeded(db);
    const bookingsCol = db.collection<Booking>("bookings");
    const showtimesCol = db.collection<Showtime>("showtimes");

    const updated = await bookingsCol.findOneAndUpdate(
      { bookingCode: code, status: "confirmed" },
      { $set: { status: "cancelled" } },
      { returnDocument: "after" }
    );

    if (!updated) {
      return {
        ok: false,
        error: "Booking not found or already cancelled.",
      };
    }

    await showtimesCol.updateOne(
      { showId: updated.showId },
      { $pullAll: { bookedSeats: updated.seats } }
    );

    return { ok: true, booking: stripId(updated) as Booking };
  }

  const mem = getMemoryStore();
  const booking = mem.bookings.find((b) => b.bookingCode === code);
  if (!booking || booking.status === "cancelled") {
    return {
      ok: false,
      error: "Booking not found or already cancelled.",
    };
  }
  booking.status = "cancelled";
  const show = mem.showtimes.find((s) => s.showId === booking.showId);
  if (show) {
    show.bookedSeats = show.bookedSeats.filter(
      (seat) => !booking.seats.includes(seat)
    );
  }
  return { ok: true, booking };
}
