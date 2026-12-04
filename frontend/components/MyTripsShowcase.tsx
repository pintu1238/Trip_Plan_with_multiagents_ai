import Image from "next/image";
import Link from "next/link";
import TripIcon from "@/components/TripIcon";

const ACTIVE_TRIPS = [
  { id: "meghalaya", title: "Trip to Meghalaya", duration: 6, image: "/home/trips/trip-meghalaya.jpg" },
  { id: "phuket", title: "Trip to Phuket", duration: 5, image: "/home/trips/trip-phuket.jpg" },
  { id: "kyoto", title: "Trip to Kyoto", duration: 5, image: "/home/trips/trip-kyoto.jpg" },
  { id: "barcelona", title: "Trip to Barcelona", duration: 6, image: "/home/trips/trip-barcelona.jpg" },
  { id: "istanbul", title: "Trip to Istanbul", duration: 5, image: "/home/trips/trip-istanbul.jpg" },
] as const;

export default function MyTripsShowcase() {
  return (
    <section className="landing-section my-trips-section" aria-labelledby="my-trips-heading">
      <div className="my-trips-layout">
        <div className="my-trips-copy">
          <p className="my-trips-kicker">
            <TripIcon name="spark" size={13} className="kicker-icon" />
            Saved on your dashboard
          </p>
          <h2 id="my-trips-heading" className="my-trips-title">
            My Trips
          </h2>
          <p className="my-trips-lead">
            View and manage your saved trips in one place. Each plan is customized to your preferences with a
            day-by-day itinerary — track, reopen, or refine anytime from your TripMate dashboard.
          </p>
          <div className="my-trips-ctas">
            <Link className="send-btn home-cta-primary btn-shine my-trips-cta" href="/register">
              Create free account
            </Link>
          </div>
        </div>

        <aside className="my-trips-mockup" aria-label="Preview of saved trips dashboard">
          <header className="my-trips-mockup-top">
            <div className="my-trips-mockup-brand">
              <Image src="/tripmate-logo.jpg" alt="" width={28} height={28} className="my-trips-mockup-logo" />
              <span>TripMate AI</span>
            </div>
            <span className="my-trips-mockup-pill">Saved trips preview</span>
          </header>

          <div className="my-trips-mockup-toolbar">
            <h3 className="my-trips-active-title">Active Trips</h3>
            <button type="button" className="my-trips-wishlist-btn">
              Show wishlisted trips
            </button>
          </div>

          <div className="my-trips-mockup-grid">
            {ACTIVE_TRIPS.map((trip, i) => (
              <article key={trip.id} className="my-trips-card">
                <span className="my-trips-card-dismiss" aria-hidden>
                  <TripIcon name="x" size={14} />
                </span>
                <span className={`my-trips-card-heart${i === 2 ? " my-trips-card-heart--on" : ""}`} aria-hidden>
                  <TripIcon name={i === 2 ? "heart-solid" : "heart"} size={12} />
                </span>
                <Image
                  src={trip.image}
                  alt=""
                  fill
                  sizes="(max-width: 900px) 33vw, 140px"
                  className="my-trips-card-img"
                />
                <div className="my-trips-card-shade" />
                <div className="my-trips-card-meta">
                  <p className="my-trips-card-title">{trip.title}</p>
                  <p className="my-trips-card-days">Duration: {trip.duration}</p>
                </div>
              </article>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}