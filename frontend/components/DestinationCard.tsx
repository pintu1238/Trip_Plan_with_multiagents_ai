import Image from "next/image";
import Link from "next/link";
import TripIcon from "@/components/TripIcon";
import {
  destinationImage,
  type DestinationSummary,
} from "@/lib/destination-summaries";

type DestinationCardProps = {
  destination: DestinationSummary;
  priority?: boolean;
};

export default function DestinationCard({ destination, priority }: DestinationCardProps) {
  const href = `/destinations/${destination.slug}`;

  return (
    <Link href={href} className="destination-card">
      <Image
        src={destinationImage(destination.slug)}
        alt={`${destination.name} travel destination`}
        fill
        unoptimized
        sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 480px"
        className="destination-card-img"
        priority={priority}
      />
      <div className="destination-card-shade" />
      <div className="destination-card-body">
        <div className="destination-card-row">
          <span className="destination-card-icon" aria-hidden>
            <TripIcon name="map-pin" size={16} />
          </span>
          <h3 className="destination-card-title">{destination.name}</h3>
          <span className="destination-card-days">{destination.days} days</span>
        </div>
      </div>
    </Link>
  );
}