import { buildAiPrompt } from "@/lib/destination-factory";
import { destinationImage } from "@/lib/destination-summaries";
import { INDIA_DESTINATION_SEEDS, INTERNATIONAL_DESTINATION_SEEDS } from "@/lib/destinations-seeds";
import { getDestinationBySlug } from "@/lib/destinations";

/** Curated mix of India + international — shown on signed-in dashboard */
export const DASHBOARD_QUICK_START_SLUGS = [
  "goa",
  "kerala",
  "jaipur",
  "ladakh",
  "manali",
  "agra",
  "delhi",
  "mumbai",
  "darjeeling",
  "amritsar",
  "new-york",
  "maldives",
  "dubai",
  "tokyo",
  "paris",
  "london",
  "bali",
  "singapore",
  "rome",
  "barcelona",
  "sydney",
  "istanbul",
  "santorini",
  "phuket",
] as const;

export type DashboardQuickStart = {
  slug: string;
  name: string;
  region: string;
  days: number;
  emoji: string;
  tagline: string;
  href: string;
  image: string;
};

const seedMap = new Map(
  [...INDIA_DESTINATION_SEEDS, ...INTERNATIONAL_DESTINATION_SEEDS].map((s) => [s.slug, s] as const),
);

function plannerHref(prompt: string): string {
  const params = new URLSearchParams({ prompt, autostart: "1" });
  return `/planner?${params.toString()}`;
}

export function getDashboardQuickStarts(): DashboardQuickStart[] {
  return DASHBOARD_QUICK_START_SLUGS.flatMap((slug) => {
    const legacy = getDestinationBySlug(slug);
    if (legacy) {
      return [
        {
          slug,
          name: legacy.name,
          region: legacy.region,
          days: legacy.days,
          emoji: legacy.emoji,
          tagline: legacy.tagline,
          href: plannerHref(legacy.aiPrompt),
          image: destinationImage(slug),
        },
      ];
    }
    const seed = seedMap.get(slug);
    if (!seed) return [];
    const days = seed.days ?? (seed.region.startsWith("India") ? 5 : 6);
    return [
      {
        slug,
        name: seed.name,
        region: seed.region,
        days,
        emoji: seed.emoji,
        tagline: seed.tagline,
        href: plannerHref(buildAiPrompt(seed.name, days, seed.region)),
        image: destinationImage(slug),
      },
    ];
  });
}