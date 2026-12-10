import { SEAT_TIERS, SNACK_MENU } from "./seat-layout";
import { CITIES, getUpcomingDates } from "./seed-data";
import {
  getBookingByCode,
  listBookings,
  listMovies,
  listShowtimesForCity,
  listTheatres,
} from "./store";
import { Booking, CityName, Movie, Showtime, Theatre } from "./types";

export interface ChatAction {
  label: string;
  href: string;
  sublabel?: string;
}

export interface ChatHistoryTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ChatReply {
  reply: string;
  engine: "gemini" | "openai" | "cinebot-smart";
  actions: ChatAction[];
}

function buildActionsForMovies(movies: Movie[], city: CityName): ChatAction[] {
  return movies.slice(0, 3).map((m) => ({
    label: `Book ${m.title}`,
    href: `/movies/${m.slug}`,
    sublabel: `${m.rating.toFixed(1)}★ • ${m.formats[0]} • ${city}`,
  }));
}

function buildActionsForShowtimes(
  showtimes: Showtime[],
  movies: Movie[],
  theatres: Theatre[]
): ChatAction[] {
  return showtimes.slice(0, 3).map((s) => {
    const movie = movies.find((m) => m.slug === s.movieSlug);
    const theatre = theatres.find((t) => t.slug === s.theatreSlug);
    const seatsLeft = Math.max(0, s.totalSeats - s.bookedSeats.length);
    return {
      label: `${movie?.title || s.movieSlug} • ${s.time}`,
      href: `/book/${encodeURIComponent(s.showId)}`,
      sublabel: `${theatre?.name || s.theatreSlug} • ${s.format} • ${seatsLeft} seats left`,
    };
  });
}

function formatSmartFallbackReply(params: {
  message: string;
  city: CityName;
  movies: Movie[];
  theatres: Theatre[];
  showtimes: Showtime[];
  matchedBooking: Booking | null;
  emailBookings: Booking[];
}): { reply: string; actions: ChatAction[] } {
  const {
    message,
    city,
    movies,
    theatres,
    showtimes,
    matchedBooking,
    emailBookings,
  } = params;
  const q = message.toLowerCase();
  const nowShowing = movies.filter((m) => m.status === "now_showing");
  const comingSoon = movies.filter((m) => m.status === "coming_soon");

  // 1. Specific booking code lookup
  if (matchedBooking) {
    return {
      reply: `Here are the live details for booking **${matchedBooking.bookingCode}**:\n• **Movie:** ${matchedBooking.movieTitle} (${matchedBooking.format}, ${matchedBooking.language})\n• **Theatre:** ${matchedBooking.theatreName}, ${matchedBooking.city}\n• **Show:** ${matchedBooking.showDate} at ${matchedBooking.showTime} (${matchedBooking.screenName})\n• **Seats:** ${matchedBooking.seats.join(", ")}\n• **Status:** ${matchedBooking.status.toUpperCase()} • Total: ₹${matchedBooking.totalAmount}`,
      actions: [
        {
          label: "Open My M-Tickets",
          href: "/bookings",
          sublabel: `View QR Pass for ${matchedBooking.bookingCode}`,
        },
      ],
    };
  }

  // 2. Email booking lookup
  if (emailBookings.length > 0) {
    const latest = emailBookings[0];
    return {
      reply: `Found **${emailBookings.length}** booking(s) for that email! Latest ticket:\n• **${latest.bookingCode}** — ${latest.movieTitle} at ${latest.theatreName} (${latest.showDate}, ${latest.showTime})\n• Seats: **${latest.seats.join(", ")}** (${latest.status})`,
      actions: [
        {
          label: "View All My Tickets",
          href: "/bookings",
          sublabel: "Download QR passes or cancel seats",
        },
      ],
    };
  }

  // 3. Direct movie title match
  const matchedMovie = movies.find((m) =>
    q.includes(m.title.toLowerCase())
  );
  if (matchedMovie) {
    const movieShows = showtimes.filter(
      (s) => s.movieSlug === matchedMovie.slug
    );
    if (matchedMovie.status === "coming_soon") {
      return {
        reply: `**${matchedMovie.title}** (${matchedMovie.certificate}) is **${matchedMovie.releaseDate}**!\n• **Genres:** ${matchedMovie.genres.join(", ")}\n• **Languages:** ${matchedMovie.languages.join(", ")}\n• **Rating Buzz:** ${matchedMovie.rating.toFixed(1)}/10 (${matchedMovie.votes})\n• ${matchedMovie.synopsis}`,
        actions: [
          {
            label: `Preview ${matchedMovie.title}`,
            href: `/movies/${matchedMovie.slug}`,
            sublabel: `${matchedMovie.releaseDate} • Cast & Details`,
          },
        ],
      };
    }
    return {
      reply: `**${matchedMovie.title}** (${matchedMovie.rating.toFixed(1)}★ • ${matchedMovie.certificate}) is playing in **${city}** today!\n• **Formats:** ${matchedMovie.formats.join(", ")}\n• **Languages:** ${matchedMovie.languages.join(", ")}\n• **Duration:** ${Math.floor(matchedMovie.durationMinutes / 60)}h ${matchedMovie.durationMinutes % 60}m\n\nPick a showtime below to jump straight to the interactive seat map:`,
      actions:
        movieShows.length > 0
          ? buildActionsForShowtimes(movieShows, movies, theatres)
          : buildActionsForMovies([matchedMovie], city),
    };
  }

  // 4. Language or Genre filtering (supports English + Telugu/Tenglish)
  const langMatch = ["telugu", "hindi", "english", "tamil"].find((l) =>
    q.includes(l)
  );
  const genreMatch = [
    "action",
    "sci-fi",
    "scifi",
    "thriller",
    "comedy",
    "drama",
    "musical",
    "romance",
  ].find((g) => q.includes(g));
  const formatMatch = ["imax", "4dx", "dolby", "laser", "2d"].find((f) =>
    q.includes(f)
  );

  if (langMatch || genreMatch || formatMatch) {
    const filtered = nowShowing.filter((m) => {
      const okLang = langMatch
        ? m.languages.some((l) => l.toLowerCase() === langMatch)
        : true;
      const okGenre = genreMatch
        ? m.genres.some((g) =>
            g.toLowerCase().replace("-", "").includes(genreMatch.replace("-", ""))
          )
        : true;
      const okFmt = formatMatch
        ? m.formats.some((f) => f.toLowerCase().includes(formatMatch))
        : true;
      return okLang && okGenre && okFmt;
    });

    if (filtered.length > 0) {
      const listText = filtered
        .map(
          (m) =>
            `• **${m.title}** (${m.rating.toFixed(1)}★) — ${m.genres.join("/")} • ${m.formats.slice(0, 2).join(", ")}`
        )
        .join("\n");
      return {
        reply: `Here are the top matches in **${city}** right now:\n${listText}\n\nTap any movie below to view theatre showtimes:`,
        actions: buildActionsForMovies(filtered, city),
      };
    }
  }

  // 5. Seat Prices / Ticket cost
  if (
    q.includes("price") ||
    q.includes("cost") ||
    q.includes("entha") ||
    q.includes("rate") ||
    q.includes("tier") ||
    q.includes("recliner")
  ) {
    const tierLines = SEAT_TIERS.map(
      (t) => `• **${t.label}** (Rows ${t.rows.join(", ")}) — Base **₹${t.price}** (${t.description})`
    ).join("\n");
    return {
      reply: `Ticket pricing in **${city}** depends on seat tier (IMAX / 4DX evening shows carry a small 1.2x–1.3x premium):\n${tierLines}\n• Convenience fee is ₹28/ticket + 18% GST on fee.`,
      actions: buildActionsForMovies(nowShowing.slice(0, 2), city),
    };
  }

  // 6. Snacks / Food & Beverage
  if (
    q.includes("snack") ||
    q.includes("popcorn") ||
    q.includes("food") ||
    q.includes("coffee") ||
    q.includes("combo") ||
    q.includes("nachos")
  ) {
    const snackLines = SNACK_MENU.map(
      (s) => `• **${s.name}** — **₹${s.price}** (${s.tag})`
    ).join("\n");
    return {
      reply: `You can pre-order theatre snacks right on the seat selection page and get them delivered to your seat:\n${snackLines}`,
      actions: buildActionsForMovies(nowShowing.slice(0, 2), city),
    };
  }

  // 7. Theatres in city
  if (
    q.includes("theatre") ||
    q.includes("theater") ||
    q.includes("cinema") ||
    q.includes("mall") ||
    q.includes("amb") ||
    q.includes("prasads") ||
    q.includes("pvr") ||
    q.includes("inox")
  ) {
    const tLines = theatres
      .map(
        (t) =>
          `• **${t.name}** (${t.area}) — ${t.screens} Screens • ${t.amenities.slice(0, 3).join(", ")}`
      )
      .join("\n");
    return {
      reply: `Partner multiplexes currently live in **${city}**:\n${tLines}`,
      actions: [
        {
          label: `Explore ${city} Theatres`,
          href: "/theatres",
          sublabel: `${theatres.length} multiplexes available`,
        },
      ],
    };
  }

  // 8. Cancel / Refund / M-Ticket help
  if (
    q.includes("cancel") ||
    q.includes("refund") ||
    q.includes("ticket") ||
    q.includes("qr") ||
    q.includes("booking")
  ) {
    return {
      reply: `You can view all your **QR M-Tickets** or cancel a confirmed booking anytime in **My Tickets**—cancelling automatically frees your seats back to the theatre! If you share your booking code (like \`CP-XXXXXX\`) here, I can also look it up for you.`,
      actions: [
        {
          label: "Open My Tickets",
          href: "/bookings",
          sublabel: "Lookup by email or booking ID",
        },
      ],
    };
  }

  // 9. Coming soon
  if (q.includes("coming") || q.includes("upcoming") || q.includes("next")) {
    const csLines = comingSoon
      .map((m) => `• **${m.title}** (${m.releaseDate}) — ${m.genres.join("/")}`)
      .join("\n");
    return {
      reply: `Upcoming theatrical releases on CinePulse:\n${csLines}`,
      actions: buildActionsForMovies(comingSoon, city),
    };
  }

  // 10. Showtimes / Tonight / Today / Recommendations / Greetings
  if (
    q.includes("show") ||
    q.includes("today") ||
    q.includes("tonight") ||
    q.includes("movie") ||
    q.includes("recommend") ||
    q.includes("suggest") ||
    q.includes("best") ||
    q.includes("emunnayi") ||
    q.includes("hi") ||
    q.includes("hello")
  ) {
    const topMovies = [...nowShowing]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 4);
    const lines = topMovies
      .map(
        (m) =>
          `• **${m.title}** (${m.rating.toFixed(1)}★) — ${m.languages.slice(0, 2).join(", ")} • ${m.formats[0]}`
      )
      .join("\n");

    const eveningShows = showtimes.filter(
      (s) => s.time.includes("07:30") || s.time.includes("04:45")
    );

    return {
      reply: `Namaste! Welcome to **CinePulse** in **${city}** 🎬\n\nTop-rated movies playing today:\n${lines}\n\nWant to jump straight into seat selection? Tap a showtime below or ask me about languages, prices, snacks, or booking IDs!`,
      actions:
        eveningShows.length > 0
          ? buildActionsForShowtimes(eveningShows, movies, theatres)
          : buildActionsForMovies(topMovies, city),
    };
  }

  // General fallback
  const top3 = [...nowShowing].sort((a, b) => b.rating - a.rating).slice(0, 3);
  return {
    reply: `I'm **CineBot**, your CinePulse movie assistant for **${city}**! Ask me things like:\n• *"Telugu or IMAX movies today"*\n• *"Ticket prices & recliner cost"*\n• *"Theatres in ${city}"*\n• *"Check booking CP-XXXXXX"*\n\nOr pick one of today's trending blockbusters below:`,
    actions: buildActionsForMovies(top3, city),
  };
}

function buildSystemPrompt(params: {
  city: CityName;
  today: string;
  movies: Movie[];
  theatres: Theatre[];
  showtimes: Showtime[];
  matchedBooking: Booking | null;
}) {
  const { city, today, movies, theatres, showtimes, matchedBooking } = params;
  const movieSummary = movies
    .map(
      (m) =>
        `- ${m.title} (slug: ${m.slug}, status: ${m.status}, rating: ${m.rating}/10, cert: ${m.certificate}, languages: ${m.languages.join("/")}, formats: ${m.formats.join("/")}, genres: ${m.genres.join("/")})`
    )
    .join("\n");

  const theatreSummary = theatres
    .map((t) => `- ${t.name} (${t.area}) [amenities: ${t.amenities.join(", ")}]`)
    .join("\n");

  const showSample = showtimes
    .slice(0, 18)
    .map((s) => {
      const left = s.totalSeats - s.bookedSeats.length;
      return `- ${s.movieSlug} @ ${s.theatreSlug} | ${s.time} | ${s.format} (${s.language}) | ${left} seats left | showId: ${s.showId}`;
    })
    .join("\n");

  const priceSummary = SEAT_TIERS.map(
    (t) => `${t.label} (rows ${t.rows.join(",")}): Rs.${t.price}`
  ).join("; ");

  const snackSummary = SNACK_MENU.map((s) => `${s.name}: Rs.${s.price}`).join(
    "; "
  );

  return `You are CineBot, the friendly, concise AI cinema concierge for CinePulse (a modern BookMyShow-style movie ticket booking web app).
Respond naturally in the user's language (English or Telugu/Tenglish if they write in Telugu/Tenglish). Keep replies crisp (under 140 words), helpful, and accurate strictly using the live database snapshot below. Never invent movies, theatres, or prices not listed here.

Active City: ${city}
Today's Date: ${today}

Movies Catalog:
${movieSummary}

Theatres in ${city}:
${theatreSummary}

Sample Live Showtimes Today in ${city}:
${showSample}

Base Ticket Tiers: ${priceSummary} (IMAX/4DX evening shows use 1.2x-1.3x multiplier; convenience fee Rs.28/ticket + 18% GST on fee).
Snacks Menu: ${snackSummary}
${
  matchedBooking
    ? `Looked-up Booking: ${matchedBooking.bookingCode} | ${matchedBooking.movieTitle} | ${matchedBooking.theatreName} | ${matchedBooking.showDate} ${matchedBooking.showTime} | Seats: ${matchedBooking.seats.join(", ")} | Status: ${matchedBooking.status} | Total: Rs.${matchedBooking.totalAmount}`
    : ""
}`;
}

async function callGemini(
  apiKey: string,
  systemPrompt: string,
  history: ChatHistoryTurn[],
  userMessage: string
): Promise<string | null> {
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const contents = [
    ...history.slice(-6).map((h) => ({
      role: h.role === "assistant" ? "model" : "user",
      parts: [{ text: h.content }],
    })),
    { role: "user", parts: [{ text: userMessage }] },
  ];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 350,
          },
        }),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text || "")
        .join("")
        .trim() || "";
    return text || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenAI(
  apiKey: string,
  systemPrompt: string,
  history: ChatHistoryTurn[],
  userMessage: string
): Promise<string | null> {
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature: 0.5,
        max_tokens: 350,
        messages: [
          { role: "system", content: systemPrompt },
          ...history.slice(-6).map((h) => ({
            role: h.role,
            content: h.content,
          })),
          { role: "user", content: userMessage },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function generateChatResponse(input: {
  message: string;
  city?: string;
  history?: ChatHistoryTurn[];
}): Promise<ChatReply> {
  const city: CityName =
    input.city && CITIES.includes(input.city as CityName)
      ? (input.city as CityName)
      : "Hyderabad";
  const today = getUpcomingDates(1)[0].date;

  const [{ movies }, theatres, showtimes] = await Promise.all([
    listMovies(),
    listTheatres(city),
    listShowtimesForCity(city, today),
  ]);

  // Check if user pasted a booking code (CP-XXXXXX) or email
  const codeMatch = input.message.match(/\bCP-[A-Z0-9]{4,10}\b/i);
  const emailMatch = input.message.match(
    /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i
  );

  const [matchedBooking, emailBookings] = await Promise.all([
    codeMatch ? getBookingByCode(codeMatch[0]) : Promise.resolve(null),
    emailMatch ? listBookings({ email: emailMatch[0] }) : Promise.resolve([]),
  ]);

  // Compute relevant contextual quick-action buttons
  const smartFallback = formatSmartFallbackReply({
    message: input.message,
    city,
    movies,
    theatres,
    showtimes,
    matchedBooking,
    emailBookings,
  });

  const systemPrompt = buildSystemPrompt({
    city,
    today,
    movies,
    theatres,
    showtimes,
    matchedBooking,
  });

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    const llmReply = await callGemini(
      geminiKey,
      systemPrompt,
      input.history || [],
      input.message
    );
    if (llmReply) {
      return {
        reply: llmReply,
        engine: "gemini",
        actions: smartFallback.actions,
      };
    }
  }

  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) {
    const llmReply = await callOpenAI(
      openaiKey,
      systemPrompt,
      input.history || [],
      input.message
    );
    if (llmReply) {
      return {
        reply: llmReply,
        engine: "openai",
        actions: smartFallback.actions,
      };
    }
  }

  return {
    reply: smartFallback.reply,
    engine: "cinebot-smart",
    actions: smartFallback.actions,
  };
}
