"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import Reveal from "@/components/Reveal";
import CuratedItineraries from "@/components/CuratedItineraries";
import MyTripsShowcase from "@/components/MyTripsShowcase";
import HeroCarousel from "@/components/HeroCarousel";
import TripIcon from "@/components/TripIcon";

const ReviewsMasonry = dynamic(() => import("@/components/ReviewsMasonry"), {
  loading: () => (
    <section className="landing-section reviews-section reviews-section--loading" aria-hidden>
      <p className="section-sub">Loading traveler reviews…</p>
    </section>
  ),
});

const STATS = [
  { value: "3", label: "AI agents per plan" },
  { value: "60s", label: "Typical first response" },
  { value: "0", label: "Sign-up to try" },
  { value: "PDF", label: "Export ready" },
] as const;

const AGENTS = [
  { name: "Search", desc: "Flights + hotels in parallel via live tools." },
  { name: "Itinerary", desc: "Day-by-day plan matched to your budget." },
  { name: "Final", desc: "Polished brief with summary and tips." },
] as const;

const FEATURES = [
  { title: "Guest mode", desc: "Use the planner instantly — no account required." },
  { title: "Multi-turn chat", desc: "Refine the same trip with follow-up messages." },
  { title: "Live flight data", desc: "AviationStack-powered route awareness." },
  { title: "Hotel discovery", desc: "Tavily search for stays and areas." },
  { title: "Cloud saves", desc: "Sign up to sync trips to your dashboard." },
  { title: "PDF export", desc: "Download a shareable travel document." },
] as const;

const DESTINATIONS = [
  "Japan · 7 days",
  "Dubai · 5 days",
  "Thailand · budget",
  "Europe · multi-city",
  "Bangladesh → anywhere",
  "Weekend getaway",
] as const;

const FAQ = [
  {
    q: "Do I need to sign up?",
    a: "No. Open the planner and generate plans as a guest. Create a free account when you want saved trips.",
  },
  {
    q: "What do the agents do?",
    a: "Search (tools), Itinerary (LLM), and Final (LLM) run as a LangGraph pipeline on every request.",
  },
  {
    q: "Are flight prices guaranteed?",
    a: "We show live route context; fares may not always be available from the flight API. Always verify before booking.",
  },
  {
    q: "Is my data private?",
    a: "Guest chats stay in your browser. Logged-in trips are stored in your account on our database.",
  },
] as const;

export default function HomeLanding() {
  return (
    <div className="landing">
      {/* 1 — Hero carousel */}
      <section className="landing-section landing-hero-wrap">
        <HeroCarousel />
      </section>

      <CuratedItineraries />

      {/* 2 — Stats */}
      <section className="landing-section">
        <Reveal>
          <div className="stats-grid">
            {STATS.map((s, i) => (
              <Reveal key={s.label} delay={i * 80} className="stat-card">
                <strong className="stat-value">{s.value}</strong>
                <span>{s.label}</span>
              </Reveal>
            ))}
          </div>
        </Reveal>
      </section>

      {/* 3 — Marquee */}
      <section className="landing-section landing-marquee-wrap">
        <div className="marquee" aria-hidden>
          <div className="marquee-track">
            LangGraph · Groq · PostgreSQL · Tavily · AviationStack · Next.js · FastAPI ·&nbsp;
            LangGraph · Groq · PostgreSQL · Tavily · AviationStack · Next.js · FastAPI ·&nbsp;
          </div>
        </div>
      </section>

      {/* 4 — How it works */}
      <section className="landing-section">
        <Reveal>
          <h2 className="section-title">How it works</h2>
          <p className="section-sub">Three steps from idea to downloadable plan.</p>
        </Reveal>
        <ol className="steps-list steps-list--landing">
          {[
            { t: "Ask naturally", b: "Describe destination, days, budget, and departure city." },
            { t: "Agents collaborate", b: "Tools fetch data; LLM agents shape itinerary and final answer." },
            { t: "Export & refine", b: "Copy, PDF, or chat again on the same thread." },
          ].map((step, i) => (
            <li key={step.t}>
              <Reveal delay={i * 100} className="steps-list-reveal">
                <span className="step-num step-num--pulse">{i + 1}</span>
                <div>
                  <h3>{step.t}</h3>
                  <p>{step.b}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* 5 — Agent pipeline */}
      <section className="landing-section">
        <Reveal>
          <h2 className="section-title">Agent pipeline</h2>
          <p className="section-sub">Each stage is a dedicated node in the LangGraph workflow.</p>
          <div className="pipeline">
            {AGENTS.map((a, i) => (
              <Reveal key={a.name} delay={i * 120} className="pipeline-node">
                <span className="pipeline-connector" />
                <h3>{a.name}</h3>
                <p>{a.desc}</p>
              </Reveal>
            ))}
          </div>
        </Reveal>
      </section>

      {/* 6 — Features */}
      <section className="landing-section">
        <Reveal>
          <h2 className="section-title">Built for real travelers</h2>
        </Reveal>
        <div className="feature-grid">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 60} className="feature-card">
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <MyTripsShowcase />

      {/* 7 — Guest vs account */}
      <section className="landing-section access-tiers-section" aria-labelledby="access-tiers-heading">
        <Reveal>
          <p className="access-tiers-kicker">
            <TripIcon name="spark" size={13} className="kicker-icon" />
            Choose your path
          </p>
          <h2 id="access-tiers-heading" className="section-title">
            Try instantly or save every trip
          </h2>
          <p className="section-sub access-tiers-lead">
            Same multi-agent AI — guest mode needs zero signup. Create a free account when you want history in the
            cloud.
          </p>
        </Reveal>

        <div className="access-tiers-grid">
          <Reveal delay={40} className="access-tiers-grid-item">
            <article className="access-tier-card access-tier-card--guest">
              <div className="access-tier-card-top">
                <span className="access-tier-icon" aria-hidden>
                  <TripIcon name="bolt" size={26} />
                </span>
                <span className="access-tier-badge access-tier-badge--muted">No sign-up</span>
              </div>
              <h3 className="access-tier-name">Guest</h3>
              <p className="access-tier-price">
                <span className="access-tier-price-value">₹0</span>
                <span className="access-tier-price-period">forever</span>
              </p>
              <p className="access-tier-tagline">Open the planner and start chatting in seconds.</p>
              <ul className="access-tier-features">
                <li>Instant access — no wall</li>
                <li>Full AI plan in this browser</li>
                <li>PDF export of your itinerary</li>
              </ul>
              <Link className="send-btn home-cta-primary btn-shine access-tier-cta" href="/planner">
                Start now
              </Link>
            </article>
          </Reveal>

          <p className="access-tiers-or" aria-hidden>
            or
          </p>

          <Reveal delay={120} className="access-tiers-grid-item">
            <article className="access-tier-card access-tier-card--featured">
              <div className="access-tier-glow" aria-hidden />
              <div className="access-tier-card-top">
                <span className="access-tier-icon" aria-hidden>
                  <TripIcon name="cloud" size={26} />
                </span>
                <span className="access-tier-badge">Recommended</span>
              </div>
              <h3 className="access-tier-name">Free account</h3>
              <p className="access-tier-price">
                <span className="access-tier-price-value">₹0</span>
                <span className="access-tier-price-period">/ month</span>
              </p>
              <p className="access-tier-tagline">Sync trips across devices with your dashboard.</p>
              <ul className="access-tier-features">
                <li>Saved trip history</li>
                <li>Dashboard &amp; settings</li>
                <li>Default home airport (IATA)</li>
              </ul>
              <Link className="copy-btn home-cta-secondary access-tier-cta" href="/register">
                Sign up free
              </Link>
            </article>
          </Reveal>
        </div>
      </section>

      {/* 8 — Destinations */}
      <section className="landing-section">
        <Reveal>
          <h2 className="section-title">Popular prompts</h2>
          <p className="section-sub">Click a tag in the planner or paste your own dream trip.</p>
          <div className="tag-cloud">
            {DESTINATIONS.map((d) => (
              <Link key={d} href="/planner" className="tag-pill">
                {d}
              </Link>
            ))}
          </div>
        </Reveal>
      </section>

      {/* 9 — FAQ */}
      <section className="landing-section landing-faq">
        <Reveal>
          <h2 className="section-title">FAQ</h2>
        </Reveal>
        <div className="faq-list">
          {FAQ.map((item, i) => (
            <Reveal key={item.q} delay={i * 50}>
              <details className="faq-item">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="landing-section landing-cta-final">
        <Reveal>
          <BrandLogo size={56} showWordmark href={false} />
          <h2 className="section-title">Your next trip starts here</h2>
          <p className="section-sub">No install. No sign-up wall. Just open the planner.</p>
          <Link className="send-btn home-cta-primary btn-shine landing-cta-big" href="/planner">
            Open AI planner
          </Link>
        </Reveal>
      </section>

      {/* Reviews — directly above site footer */}
      <ReviewsMasonry />
    </div>
  );
}