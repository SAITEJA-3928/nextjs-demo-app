import { SeatTierConfig, SnackItem } from "./types";

export const SEAT_TIERS: SeatTierConfig[] = [
  {
    id: "recliner",
    label: "Royal Recliner",
    price: 450,
    rows: ["A"],
    description: "Plush motorized loungers with side tables",
  },
  {
    id: "prime",
    label: "Prime Executive",
    price: 290,
    rows: ["B", "C", "D", "E"],
    description: "Optimal eye-level Dolby surround sweet spot",
  },
  {
    id: "classic",
    label: "Classic Front",
    price: 190,
    rows: ["F", "G", "H"],
    description: "Value front-section comfort seating",
  },
];

// 12 columns per row (1..12), with an aisle gap between 6 and 7
export const SEAT_COLUMNS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

export const ALL_SEAT_IDS: string[] = SEAT_TIERS.flatMap((tier) =>
  tier.rows.flatMap((row) =>
    (tier.id === "recliner" ? [1, 2, 3, 4, 7, 8, 9, 10] : [...SEAT_COLUMNS]).map(
      (col) => `${row}${col}`
    )
  )
);

export function getRowColumns(row: string): number[] {
  if (row === "A") {
    return [1, 2, 3, 4, 7, 8, 9, 10];
  }
  return [...SEAT_COLUMNS];
}

export function getSeatTier(seatId: string): SeatTierConfig {
  const row = seatId.charAt(0).toUpperCase();
  const found = SEAT_TIERS.find((t) => t.rows.includes(row));
  return found ?? SEAT_TIERS[2];
}

export function getSeatPrice(seatId: string, priceMultiplier = 1): number {
  const tier = getSeatTier(seatId);
  return Math.round((tier.price * priceMultiplier) / 10) * 10;
}

export function calculateOrderTotals(
  seats: string[],
  priceMultiplier: number,
  snacks: { unitPrice: number; qty: number }[]
) {
  const ticketSubtotal = seats.reduce(
    (sum, seat) => sum + getSeatPrice(seat, priceMultiplier),
    0
  );
  const snacksSubtotal = snacks.reduce(
    (sum, s) => sum + s.unitPrice * s.qty,
    0
  );
  const convenienceFee = seats.length > 0 ? seats.length * 28 : 0;
  const gst = Math.round(convenienceFee * 0.18);
  const totalAmount = ticketSubtotal + snacksSubtotal + convenienceFee + gst;

  return {
    ticketSubtotal,
    snacksSubtotal,
    convenienceFee,
    gst,
    totalAmount,
  };
}

export const SNACK_MENU: SnackItem[] = [
  {
    id: "tub-caramel",
    name: "Caramel & Cheese Dual Popcorn Tub",
    description: "Jumbo theatre tub + 2 chilled 500ml colas",
    price: 380,
    tag: "Bestseller",
    isVeg: true,
  },
  {
    id: "nachos-salsa",
    name: "Loaded Peri-Peri Nachos",
    description: "Crispy tortilla chips with warm jalapeno cheese dip",
    price: 260,
    tag: "Crispy",
    isVeg: true,
  },
  {
    id: "cold-coffee",
    name: "Belgian Mocha Cold Brew",
    description: "350ml signature iced coffee bottle",
    price: 210,
    tag: "Chilled",
    isVeg: true,
  },
  {
    id: "chicken-sliders",
    name: "Smoked BBQ Chicken Sliders",
    description: "Pair of warm brioche sliders with herb fries",
    price: 340,
    tag: "Chef Special",
    isVeg: false,
  },
];
