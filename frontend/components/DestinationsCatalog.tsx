import Reveal from "@/components/Reveal";
import TripIcon from "@/components/TripIcon";
import DestinationCard from "@/components/DestinationCard";
import { DESTINATION_SUMMARIES } from "@/lib/destination-summaries";

export default function DestinationsCatalog() {
  return (
    <div className="destinations-catalog">
      <Reveal>
        <p className="curated-kicker">
          <TripIcon name="spark" size={13} className="kicker-icon" />
          All destinations
        </p>
        <h1 className="section-title">Explore itineraries</h1>
        <p className="section-sub destinations-catalog-lead">
          Preview sample routes, then generate a personalised plan with TripMate&apos;s multi-agent AI — flights,
          hotels, and day-by-day detail.
        </p>
      </Reveal>

      <div className="curated-grid curated-grid--catalog">
        {DESTINATION_SUMMARIES.map((d, i) => (
          <div key={d.slug} className="curated-grid-item">
            <DestinationCard destination={d} priority={i < 4} />
          </div>
        ))}
      </div>
    </div>
  );
}