"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Reveal from "@/components/Reveal";
import { fetchAbout, type AboutData } from "@/lib/api";

const AGENT_STEPS = [
  {
    num: "01",
    title: "Search agent",
    body: "Runs flight and hotel lookups in parallel — live tool data, not guesswork — so your plan starts from real routes and stay options.",
  },
  {
    num: "02",
    title: "Itinerary agent",
    body: "Turns your budget, dates, and vibe into a day-by-day outline: what to see, when to move, and how days flow together.",
  },
  {
    num: "03",
    title: "Final planner",
    body: "Polishes everything into one simple, readable trip you can copy, download as PDF, or refine with follow-up messages.",
  },
] as const;

const MILESTONES = [
  { year: "Idea", text: "One frustrated evening too many spent juggling tabs for flights, hotels, and day plans." },
  { year: "Build", text: "LangGraph pipeline with Groq, FastAPI, PostgreSQL, and a Next.js front end travellers actually enjoy." },
  { year: "Today", text: "Guest mode by default — try the planner instantly; sign up when you want trips saved to your account." },
] as const;

export default function AboutContent() {
  const [about, setAbout] = useState<AboutData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchAbout()
      .then((data) => {
        if (!cancelled) setAbout(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load about page.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="app-container marketing-static-page">
        <p className="error-box">{error}</p>
      </div>
    );
  }

  if (!about) {
    return (
      <div className="app-container marketing-static-page">
        <p className="auth-subtitle">Loading…</p>
      </div>
    );
  }

  return (
    <div className="about-page">
      {/* Hero */}
      <section className="about-hero-wrap" aria-labelledby="about-hero-title">
        <div className="about-hero">
          <Image
            src="/home/hero/hero-kyoto.jpg"
            alt=""
            fill
            priority
            className="about-hero-img"
            sizes="100vw"
          />
          <div className="about-hero-overlay" aria-hidden />
          <Reveal className="about-hero-content">
            <p className="about-hero-kicker">{about.tagline}</p>
            <h1 id="about-hero-title" className="about-hero-title">
              We exist so you can <span className="text-glow text-glow--accent">travel smarter</span>, not harder
            </h1>
            <p className="about-hero-lead">{about.mission}</p>
            <div className="about-hero-actions">
              <Link href="/planner" className="send-btn home-cta-primary btn-shine">
                Try the planner
              </Link>
              <Link href="/contact" className="copy-btn home-cta-secondary about-hero-ghost">
                Talk to us
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <div className="app-container about-page-body">
        {/* Section 1 — Story */}
        <section className="about-section about-story" aria-labelledby="about-story-title">
          <Reveal>
            <div className="about-split">
              <div className="about-split-copy">
                <h2 id="about-story-title" className="about-section-title">
                  Our story
                </h2>
                <p className="about-section-lead">
                  {about.name} started with a simple frustration: planning a trip shouldn&apos;t feel like a second job.
                </p>
                <p>
                  Spreadsheet tabs, half-updated flight results, and blog posts from 2019 — we wanted one conversation
                  that ends with a plan you trust. So we wired specialized AI agents to real search tools and taught
                  them to hand off to each other, the way a great human team would.
                </p>
                <p>{about.founded_note}</p>
                <p>
                  We&apos;re still a focused product team, not a legacy OTA. That means we ship fast, listen to
                  travellers on the contact page, and keep the planner free to try without forcing sign-up on day one.
                </p>
              </div>
              <figure className="about-split-figure">
                <Image
                  src="/destinations/dubai.jpg"
                  alt="Travellers exploring a city skyline at dusk"
                  width={560}
                  height={420}
                  className="about-split-img"
                />
                <figcaption className="about-figure-caption">Built for real trips — city breaks to long hops</figcaption>
              </figure>
            </div>
          </Reveal>

          <ol className="about-timeline">
            {MILESTONES.map((item) => (
              <li key={item.year}>
                <span className="about-timeline-year">{item.year}</span>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Section 2 — How it works */}
        <section className="about-section about-agents" aria-labelledby="about-agents-title">
          <Reveal>
            <p className="about-section-kicker">Under the hood</p>
            <h2 id="about-agents-title" className="about-section-title about-section-title--center">
              Three agents, one trip
            </h2>
            <p className="about-section-lead about-section-lead--center">
              Every request runs through a LangGraph pipeline. Each agent has a job; together they produce a plan
              that&apos;s easier to read than a wall of search results.
            </p>
            <div className="about-agent-grid">
              {AGENT_STEPS.map((step) => (
                <article key={step.num} className="about-agent-card">
                  <span className="about-agent-num">{step.num}</span>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Section 3 — Values */}
        <section className="about-section planner-card about-values-block" aria-labelledby="about-values-title">
          <Reveal>
            <h2 id="about-values-title" className="about-section-title">
              What we believe
            </h2>
            <p className="about-section-lead">
              Technology should reduce stress before a trip, not add homework. These principles guide every feature we
              ship.
            </p>
            <ul className="about-values">
              {about.values.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
            <div className="about-values-extra">
              <p>
                <strong>Clarity over hype.</strong> We&apos;d rather show a simple bullet list than a broken table or
                raw API dump. If live flight data doesn&apos;t match your route, we say so plainly.
              </p>
              <p>
                <strong>Your data, your choice.</strong> Guest chats stay in your browser until you create an account.
                When you sign up, trips sync to your dashboard on our database — no surprise sharing.
              </p>
              <p>
                <strong>Always improving.</strong> Destinations, hero stories, and planner prompts evolve with feedback.
                Tell us what felt confusing — we read contact messages.
              </p>
            </div>
          </Reveal>
        </section>

        {/* Section 4 — CTA */}
        <section className="about-section about-cta-banner" aria-labelledby="about-cta-title">
          <Reveal>
            <div className="about-cta-inner">
              <div>
                <h2 id="about-cta-title" className="about-cta-title">
                  Ready to sketch your next trip?
                </h2>
                <p className="about-cta-text">
                  Describe where you want to go in plain language. No sign-up required for your first plans — save them
                  when you&apos;re ready.
                </p>
              </div>
              <div className="about-cta-actions">
                <Link href="/planner" className="send-btn home-cta-primary">
                  Open planner
                </Link>
                <Link href="/destinations" className="copy-btn home-cta-secondary">
                  Browse destinations
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </div>
    </div>
  );
}