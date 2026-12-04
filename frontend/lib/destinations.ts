import {
  INDIA_DESTINATION_SEEDS,
  INTERNATIONAL_DESTINATION_SEEDS,
} from "@/lib/destinations-seeds";
import {
  seedsToDestinations,
  type DestinationSeed,
} from "@/lib/destination-factory";

export type DestinationDay = {
  day: number;
  title: string;
  stops: string[];
};

export type Destination = {
  slug: string;
  name: string;
  region: string;
  days: number;
  emoji: string;
  tagline: string;
  aiPrompt: string;
  image: string;
  featured: boolean;
  attractions: number;
  mealsPlanned: number;
  highlights: string[];
  sampleDays: DestinationDay[];
  tips: string[];
};

function dedupeSeeds(seeds: DestinationSeed[]): DestinationSeed[] {
  const seen = new Set<string>();
  const out: DestinationSeed[] = [];
  for (const s of seeds) {
    if (seen.has(s.slug)) continue;
    seen.add(s.slug);
    out.push(s);
  }
  return out;
}

const ALL_SEEDS = dedupeSeeds([
  ...INDIA_DESTINATION_SEEDS,
  ...INTERNATIONAL_DESTINATION_SEEDS,
]);

export const DESTINATIONS: Destination[] = seedsToDestinations(ALL_SEEDS);

export const FEATURED_DESTINATIONS = DESTINATIONS.filter((d) => d.featured);

export function getDestinationBySlug(slug: string): Destination | undefined {
  return DESTINATIONS.find((d) => d.slug === slug);
}

export function plannerUrlForDestination(d: Destination, autostart = false): string {
  const params = new URLSearchParams({ prompt: d.aiPrompt });
  if (autostart) params.set("autostart", "1");
  return `/planner?${params.toString()}`;
}