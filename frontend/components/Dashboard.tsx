"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { deleteTrip, fetchTrips, fetchUsage, type TripSummary, type UsageSummary } from "@/lib/api";
import { getStoredUser } from "@/lib/auth";
import { getDashboardQuickStarts } from "@/lib/dashboard-quick-starts";
import TripIcon from "@/components/TripIcon";

const ONBOARDING_STEPS = [
  {
    step: "1",
    title: "Describe your trip",
    body: "Open the AI planner and share dates, budget, and who is travelling.",
  },
  {
    step: "2",
    title: "Let agents work",
    body: "TripMate searches flights, hotels, and builds a day-by-day route.",
  },
  {
    step: "3",
    title: "Save here automatically",
    body: "Signed-in plans land on this dashboard so you can continue anytime.",
  },
] as const;

export default function Dashboard() {
  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userName = getStoredUser()?.name ?? "traveller";

  const quickStarts = useMemo(() => getDashboardQuickStarts(), []);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const [tripList, usageData] = await Promise.all([fetchTrips(), fetchUsage()]);
      setTrips(tripList);
      setUsage(usageData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const onDelete = async (tripId: string) => {
    if (!window.confirm("Delete this trip from your history?")) return;
    try {
      await deleteTrip(tripId);
      setTrips((prev) => prev.filter((t) => t.id !== tripId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const tier = usage?.plan_tier ?? "free";
  const plansMonth = usage?.travel_plans_this_month ?? 0;
  const tripCount = trips.length;

  return (
    <main className="app-container dashboard-page">
      <header className="dashboard-hero">
        <div className="dashboard-hero-copy">
          <p className="dashboard-kicker">
            <TripIcon name="spark" size={13} className="kicker-icon" />
            Your workspace
          </p>
          <h1 className="dashboard-title">Welcome back, {userName}</h1>
          <p className="dashboard-lead">
            {tripCount > 0
              ? "Pick up saved itineraries or spin up a new plan in seconds."
              : "Your account is ready — start one AI trip and it will show up here for good."}
          </p>
        </div>
        <div className="dashboard-hero-actions">
          <Link className="send-btn dashboard-cta" href="/planner?autostart=0">
            Open AI planner
          </Link>
          <Link className="copy-btn dashboard-cta-secondary" href="/destinations">
            Browse destinations
          </Link>
        </div>
      </header>

      <div className="dashboard-stats" aria-label="Account overview">
        <article className="dashboard-stat-card">
          <span className="dashboard-stat-label">Saved trips</span>
          <strong className="dashboard-stat-value">{loading ? "…" : tripCount}</strong>
          <span className="dashboard-stat-hint">{tripCount ? "Ready to reopen or edit" : "Nothing saved yet"}</span>
        </article>
        <article className="dashboard-stat-card">
          <span className="dashboard-stat-label">Plans this month</span>
          <strong className="dashboard-stat-value">{loading ? "…" : plansMonth}</strong>
          <span className="dashboard-stat-hint">Resets each calendar month</span>
        </article>
        <article className="dashboard-stat-card">
          <span className="dashboard-stat-label">Current tier</span>
          <strong className="dashboard-stat-value dashboard-stat-value--cap">{tier}</strong>
          <Link className="dashboard-stat-link" href="/pricing">
            Compare plans →
          </Link>
        </article>
      </div>

      <section className="planner-card dashboard-card">
        <div className="card-header dashboard-card-header">
          <div>
            <h2>Your trips</h2>
            <p>Saved plans from the AI planner. Continue a thread or open full details.</p>
          </div>
          <Link className="send-btn dashboard-new" href="/planner">
            New plan
          </Link>
        </div>

        {error ? <p className="error-box">{error}</p> : null}

        {loading ? (
          <div className="dashboard-loading" aria-live="polite">
            <span className="loader" aria-hidden />
            <p>Loading your saved trips…</p>
          </div>
        ) : null}

        {!loading && tripCount === 0 ? (
          <div className="dashboard-empty-panel">
            <div className="dashboard-empty-main">
              <h3>No trips yet — let&apos;s plan your first one</h3>
              <p>
                Guest plans stay in the browser. As a signed-in user, every finished plan syncs here so you can
                continue on phone or desktop.
              </p>
              <div className="dashboard-empty-actions">
                <Link className="send-btn dashboard-cta" href="/planner">
                  Create your first plan
                </Link>
                <Link className="copy-btn dashboard-cta-secondary" href="/planner?autostart=0">
                  Try a sample prompt
                </Link>
              </div>
            </div>
            <ol className="dashboard-steps">
              {ONBOARDING_STEPS.map((item) => (
                <li key={item.step}>
                  <span className="dashboard-step-num">{item.step}</span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        {!loading && tripCount > 0 ? (
          <ul className="trip-list">
            {trips.map((trip) => (
              <li key={trip.id} className="trip-list-item">
                <div>
                  <h3>{trip.title}</h3>
                  <p className="trip-meta">
                    Updated {new Date(trip.updated_at).toLocaleString()} · {trip.llm_calls} AI steps
                  </p>
                </div>
                <div className="trip-list-actions">
                  <Link
                    className="copy-btn trip-action-btn"
                    href={`/planner?thread=${encodeURIComponent(trip.thread_id)}`}
                  >
                    Continue
                  </Link>
                  <Link className="download-btn trip-action-btn" href={`/trips/${trip.id}`}>
                    View
                  </Link>
                  <button type="button" className="trip-delete trip-action-btn" onClick={() => void onDelete(trip.id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section className="dashboard-quick-section">
        <div className="dashboard-quick-head">
          <h2>Popular quick starts</h2>
          <p>One tap opens the planner with a filled-in prompt — edit anything before you run it.</p>
        </div>
        <div className="dashboard-quick-grid">
          {quickStarts.map((item, index) => (
            <Link key={item.slug} className="dashboard-quick-card" href={item.href}>
              <Image
                src={item.image}
                alt=""
                fill
                sizes="(max-width: 600px) 50vw, (max-width: 1200px) 33vw, 20vw"
                className="dashboard-quick-img"
                priority={index < 4}
              />
              <span className="dashboard-quick-shade" aria-hidden />
              <span className="dashboard-quick-body">
                <span className="dashboard-quick-icon" aria-hidden>
                  <TripIcon name="map-pin" size={16} />
                </span>
                <span className="dashboard-quick-name">{item.name}</span>
                <span className="dashboard-quick-meta">
                  {item.region} · {item.days} days
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="dashboard-links-bar">
        <Link className="dashboard-link-tile" href="/settings">
          <strong>Account settings</strong>
          <span>Home airport, profile, preferences</span>
        </Link>
        <Link className="dashboard-link-tile" href="/contact">
          <strong>Need help?</strong>
          <span>Reach the TripMate team</span>
        </Link>
        <Link className="dashboard-link-tile" href="/pricing">
          <strong>Upgrade tier</strong>
          <span>More plans and saved history</span>
        </Link>
      </section>
    </main>
  );
}