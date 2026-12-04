"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import MarkdownContent from "@/components/MarkdownContent";
import { simplifyPlanForDisplay } from "@/lib/planDisplay";
import { fetchTrip, type TripDetail } from "@/lib/api";

type TripDetailViewProps = {
  tripId: string;
};

export default function TripDetailView({ tripId }: TripDetailViewProps) {
  const [trip, setTrip] = useState<TripDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTrip(tripId);
      setTrip(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Trip not found.");
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <main className="app-container">
        <p className="auth-subtitle">Loading trip…</p>
      </main>
    );
  }

  if (error || !trip) {
    return (
      <main className="app-container">
        <p className="error-box">{error ?? "Trip not found."}</p>
        <Link href="/dashboard" className="copy-btn dashboard-back">
          Back to dashboard
        </Link>
      </main>
    );
  }

  return (
    <main className="app-container">
      <section className="result-section">
        <div className="result-header">
          <div>
            <h2>{trip.title}</h2>
            <p className="thread-info">Thread: {trip.thread_id}</p>
          </div>
          <div className="result-actions">
            <Link
              className="send-btn"
              href={`/planner?thread=${encodeURIComponent(trip.thread_id)}`}
            >
              Continue in planner
            </Link>
            <Link className="copy-btn" href="/dashboard">
              Dashboard
            </Link>
          </div>
        </div>
        <div className="result-box">
          <MarkdownContent>
            {trip.answer ? simplifyPlanForDisplay(trip.answer) : "_No answer saved._"}
          </MarkdownContent>
        </div>
      </section>
    </main>
  );
}