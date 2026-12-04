"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  fetchMe,
  fetchTrips,
  fetchUsage,
  updateProfile,
  type AuthUser,
  type UsageSummary,
} from "@/lib/api";
import { setSession, getAccessToken } from "@/lib/auth";
import TripIcon from "@/components/TripIcon";

const AIRPORT_CHIPS = ["DEL", "BOM", "BLR", "MAA", "CCU", "HYD", "DAC", "DXB", "BKK", "SIN"] as const;

const SHORTCUTS = [
  { href: "/planner", title: "AI planner", desc: "Start or continue a trip thread", primary: true },
  { href: "/dashboard", title: "Dashboard", desc: "Saved trips & quick starts" },
  { href: "/pricing", title: "Pricing", desc: "Plan limits & upgrades" },
  { href: "/contact", title: "Contact", desc: "Questions or feedback" },
] as const;

function formatMemberSince(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(new Date(iso));
  } catch {
    return "—";
  }
}

export default function SettingsPanel() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [tripCount, setTripCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [originIata, setOriginIata] = useState("DEL");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [me, use, trips] = await Promise.all([fetchMe(), fetchUsage(), fetchTrips()]);
        if (!cancelled) {
          setUser(me);
          setName(me.name);
          setOriginIata(me.default_origin_iata);
          setUsage(use);
          setTripCount(trips.length);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load settings.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const planLabel = useMemo(() => {
    const tier = usage?.plan_tier ?? "free";
    return tier.charAt(0).toUpperCase() + tier.slice(1);
  }, [usage]);

  const onSave = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      const updated = await updateProfile({
        name: name.trim(),
        default_origin_iata: originIata.trim().toUpperCase(),
      });
      setUser(updated);
      const token = getAccessToken();
      if (token) setSession(token, updated);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="app-container settings-page">
        <p className="dashboard-loading">Loading your settings…</p>
      </main>
    );
  }

  return (
    <main className="app-container settings-page">
      <header className="dashboard-hero settings-hero">
        <div className="dashboard-hero-copy">
          <p className="dashboard-kicker settings-kicker">
            <TripIcon name="spark" size={13} className="kicker-icon" />
            Account & preferences
          </p>
          <h1 className="dashboard-title">Settings</h1>
          <p className="dashboard-lead">
            Manage your profile, default departure airport, and plan usage. Changes apply to the next trip you
            generate.
          </p>
        </div>
        <div className="dashboard-hero-actions">
          <Link className="send-btn home-cta-primary btn-shine dashboard-cta" href="/planner">
            Open planner
          </Link>
          <Link className="copy-btn home-cta-secondary dashboard-cta-secondary" href="/dashboard">
            Back to dashboard
          </Link>
        </div>
      </header>

      <div className="dashboard-stats settings-stats">
        <article className="dashboard-stat-card settings-stat-card">
          <span className="dashboard-stat-label">Current plan</span>
          <span className="dashboard-stat-value dashboard-stat-value--cap">{planLabel}</span>
          <span className="dashboard-stat-hint">Guest mode does not need an account.</span>
        </article>
        <article className="dashboard-stat-card settings-stat-card">
          <span className="dashboard-stat-label">Plans this month</span>
          <span className="dashboard-stat-value">{usage?.travel_plans_this_month ?? 0}</span>
          <span className="dashboard-stat-hint">Resets monthly on the Free tier.</span>
        </article>
        <article className="dashboard-stat-card settings-stat-card">
          <span className="dashboard-stat-label">Saved trips</span>
          <span className="dashboard-stat-value">{tripCount}</span>
          <Link href="/dashboard" className="dashboard-stat-link">
            View on dashboard →
          </Link>
        </article>
        <article className="dashboard-stat-card settings-stat-card">
          <span className="dashboard-stat-label">Default airport</span>
          <span className="dashboard-stat-value settings-stat-iata">{originIata || "—"}</span>
          <span className="dashboard-stat-hint">Used when prompts skip “from …”.</span>
        </article>
      </div>

      {error ? <p className="error-box settings-alert">{error}</p> : null}
      {saved ? <p className="settings-saved settings-saved-banner">Profile saved successfully.</p> : null}

      <h2 className="settings-section-title">Shortcuts</h2>
      <div className="dashboard-links-bar settings-shortcuts">
        {SHORTCUTS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`dashboard-link-tile settings-shortcut${"primary" in item && item.primary ? " settings-shortcut--primary" : ""}`}
          >
            <strong>{item.title}</strong>
            <span>{item.desc}</span>
          </Link>
        ))}
      </div>

      <div className="settings-grid">
        <section className="planner-card settings-card settings-card--form">
          <div className="card-header settings-card-head">
            <div>
              <h2>Profile</h2>
              <p>Display name and home airport for flight search agents.</p>
            </div>
          </div>

          <form className="settings-form" onSubmit={(e) => void onSave(e)}>
            <label className="auth-field">
              <span>Display name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={1}
                placeholder="Your name"
                autoComplete="name"
              />
            </label>

            <label className="auth-field">
              <span>Default origin (IATA)</span>
              <input
                value={originIata}
                onChange={(e) => setOriginIata(e.target.value.toUpperCase())}
                required
                minLength={3}
                maxLength={3}
                pattern="[A-Z]{3}"
                title="Three-letter airport code, e.g. DEL or DAC"
                placeholder="DEL"
                autoComplete="off"
              />
            </label>

            <div className="settings-airport-chips">
              <p className="settings-chips-label">Popular airports — tap to set</p>
              <div className="settings-chips-row">
                {AIRPORT_CHIPS.map((code) => (
                  <button
                    key={code}
                    type="button"
                    className={`settings-chip${originIata === code ? " settings-chip--active" : ""}`}
                    onClick={() => setOriginIata(code)}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            <div className="settings-form-actions">
              <button type="submit" className="send-btn home-cta-primary btn-shine settings-save-btn" disabled={saving}>
                {saving ? "Saving…" : "Save profile"}
              </button>
              <p className="settings-form-hint">Agents use this airport unless your message includes another city.</p>
            </div>
          </form>
        </section>

        <section className="planner-card settings-card settings-card--meta">
          <div className="card-header settings-card-head">
            <div>
              <h2>Account</h2>
              <p>Sign-in details and membership info.</p>
            </div>
          </div>

          <dl className="settings-dl settings-dl--rich">
            <dt>Email</dt>
            <dd>{user?.email ?? "—"}</dd>
            <dt>Member since</dt>
            <dd>{user?.created_at ? formatMemberSince(user.created_at) : "—"}</dd>
            <dt>User ID</dt>
            <dd className="settings-mono">{user?.id ? `${user.id.slice(0, 8)}…` : "—"}</dd>
            <dt>Planner mode</dt>
            <dd>Signed in — trips save to cloud</dd>
          </dl>

          <div className="settings-info-panel">
            <h3>How defaults work</h3>
            <ul className="settings-info-list">
              <li>Flight tools read your IATA code when the prompt has no departure city.</li>
              <li>Updating your name refreshes the greeting in the app header.</li>
              <li>PDF export and guest chat do not use these fields.</li>
            </ul>
          </div>

          <div className="settings-plan-panel">
            <h3>Plan snapshot</h3>
            <p>
              You&apos;re on <strong>{planLabel}</strong> with{" "}
              <strong>{usage?.travel_plans_this_month ?? 0}</strong> plan
              {(usage?.travel_plans_this_month ?? 0) === 1 ? "" : "s"} generated this month.
            </p>
            <Link className="copy-btn home-cta-secondary settings-plan-link" href="/pricing">
              Compare tiers
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}