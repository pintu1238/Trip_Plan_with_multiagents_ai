import type { Destination, DestinationDay } from "@/lib/destinations";

export type DestinationSeed = {
  slug: string;
  name: string;
  region: string;
  emoji: string;
  tagline: string;
  days?: number;
  featured?: boolean;
  highlights: string[];
};

const DEFAULT_TIPS = [
  "Book peak-season hotels and trains early",
  "Carry cash for small vendors and remote areas",
  "Check local weather and festival dates before you go",
];

export function buildAiPrompt(name: string, days: number, region: string): string {
  return `Plan a complete ${days}-day ${name} trip from India including flights, hotels, day-by-day sightseeing, estimated budget in INR, and practical travel tips. Focus on ${region}.`;
}

export function destinationImage(slug: string): string {
  const legacyLocal = new Set([
    "new-york",
    "maldives",
    "kuala-lumpur",
    "switzerland",
    "dubai",
    "tokyo",
    "phuket",
    "london",
    "paris",
    "doha",
    "tbilisi",
    "japan",
    "bangkok",
    "singapore",
    "bali",
  ]);
  if (legacyLocal.has(slug)) {
    return `/destinations/${slug}.jpg`;
  }
  return `/destinations/${slug}.jpg`;
}

function sampleDaysFromHighlights(highlights: string[], name: string): DestinationDay[] {
  const a = highlights[0] ?? name;
  const b = highlights[1] ?? "Local food trail";
  const c = highlights[2] ?? "Sunset viewpoint";
  const d = highlights[3] ?? "Market stroll";
  return [
    { day: 1, title: "Arrival & icons", stops: [a, b] },
    { day: 2, title: "Culture & nature", stops: [c, d] },
    { day: 3, title: "Hidden gems", stops: ["Neighbourhood walk", "Local cuisine highlight"] },
  ];
}

export function seedToDestination(seed: DestinationSeed): Destination {
  const days = seed.days ?? (seed.region.startsWith("India") ? 5 : 6);
  return {
    ...seed,
    days,
    featured: seed.featured ?? false,
    attractions: 8 + (seed.slug.length % 9),
    mealsPlanned: 7 + (seed.slug.length % 8),
    image: destinationImage(seed.slug),
    aiPrompt: buildAiPrompt(seed.name, days, seed.region),
    sampleDays: sampleDaysFromHighlights(seed.highlights, seed.name),
    tips: DEFAULT_TIPS,
  };
}

export function seedsToDestinations(seeds: DestinationSeed[]): Destination[] {
  return seeds.map(seedToDestination);
}