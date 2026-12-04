/** Lightweight list for grids — derived from full destination catalog. */

import { DESTINATIONS } from "@/lib/destinations";
import { destinationImage as factoryImage } from "@/lib/destination-factory";

export type DestinationSummary = {
  slug: string;
  name: string;
  region: string;
  days: number;
  emoji: string;
  tagline: string;
  featured: boolean;
};

export function destinationImage(slug: string): string {
  return factoryImage(slug);
}

export const DESTINATION_SUMMARIES: DestinationSummary[] = DESTINATIONS.map(
  ({ slug, name, region, days, emoji, tagline, featured }) => ({
    slug,
    name,
    region,
    days,
    emoji,
    tagline,
    featured,
  }),
);

export const FEATURED_DESTINATION_SUMMARIES = DESTINATION_SUMMARIES.filter((d) => d.featured);