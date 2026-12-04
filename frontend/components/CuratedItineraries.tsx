import Link from "next/link";
import Reveal from "@/components/Reveal";
import TripIcon from "@/components/TripIcon";
import DestinationCard from "@/components/DestinationCard";
import { FEATURED_DESTINATION_SUMMARIES } from "@/lib/destination-summaries";

export default function CuratedItineraries() {
  return (
    <section className="landing-section curated-section" aria-labelledby="curated-heading">
      <Reveal>
        <p className="curated-kicker">
          <TripIcon name="spark" size={13} className="kicker-icon" />
          Curated itineraries
        </p>
        <h2 id="curated-heading" className="curated-subtitle">
          Open a ready-made day-by-day plan — or use the form below to get a customised itinerary.
        </h2>
      </Reveal>

      <div className="curated-grid">
        {FEATURED_DESTINATION_SUMMARIES.map((d, i) => (
          <div key={d.slug} className="curated-grid-item">
            <DestinationCard destination={d} priority={i < 4} />
          </div>
        ))}
      </div>

      <div className="curated-explore-wrap">
        <Reveal delay={120}>
          <Link href="/destinations" className="curated-explore-link">
            Explore all destinations
          </Link>
        </Reveal>
      </div>
    </section>
  );
}