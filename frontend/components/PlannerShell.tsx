import TripIcon from "@/components/TripIcon";

export default function PlannerShell() {
  return (
    <main className="app-container planner-page">
      <section className="hero-section planner-hero">
        <div className="badge badge--with-icon">
          <TripIcon name="plane" size={16} className="badge-icon" />
          <span>Loading planner…</span>
        </div>
        <h1>AI Travel Planner</h1>
        <p>Preparing chat — one moment.</p>
      </section>
      <section className="planner-card planner-card--main" aria-busy="true">
        <div className="planner-skeleton">
          <div className="planner-skeleton-line planner-skeleton-line--wide" />
          <div className="planner-skeleton-line" />
          <div className="planner-skeleton-line planner-skeleton-line--short" />
        </div>
      </section>
    </main>
  );
}