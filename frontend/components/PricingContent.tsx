"use client";

import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";

const PLANS = [
  {
    id: "guest",
    name: "Guest",
    price: "₹0",
    period: "forever to try",
    badge: "No sign-up",
    highlight: false,
    features: [
      "Unlimited tries in your browser",
      "Full AI planner + follow-ups",
      "PDF export of latest plan",
      "History stays on this device only",
    ],
    cta: { href: "/planner", label: "Try as guest" },
    ctaClass: "copy-btn",
  },
  {
    id: "free",
    name: "Free account",
    price: "₹0",
    period: "/ month",
    badge: "Popular",
    highlight: false,
    features: [
      "3 saved AI trip plans / month",
      "Cloud trip history & dashboard",
      "PDF export",
      "Email support (rolling out)",
    ],
    cta: { href: "/register", label: "Create free account" },
    ctaClass: "send-btn",
  },
  {
    id: "pro",
    name: "Pro",
    price: "Soon",
    period: "/ month",
    badge: "Waitlist",
    highlight: true,
    features: [
      "50 AI trip plans / month",
      "Faster generation queue",
      "Priority support",
      "Stripe billing when live",
    ],
    cta: { href: "/register", label: "Join Pro waitlist" },
    ctaClass: "send-btn",
  },
] as const;

const BENEFITS = [
  {
    title: "Pay for plans, not clicks",
    text: "You are charged for trip generations — not per flight lookup tab or hidden upsells.",
  },
  {
    title: "Guest-first",
    text: "Validate the planner before you ever create an account. Zero friction on day one.",
  },
  {
    title: "Human-readable output",
    text: "Bullet summaries instead of raw API dumps — built for travellers, not developers.",
  },
  {
    title: "Multi-agent quality",
    text: "Search, itinerary, and final polish agents run on every request — not a single generic chat.",
  },
  {
    title: "Export ready",
    text: "Download PDFs to share with family or travel partners without copy-pasting walls of text.",
  },
  {
    title: "Upgrade when you need scale",
    text: "Free tier covers occasional trips; Pro is for frequent planners and teams.",
  },
] as const;

const ADVANTAGES = [
  "One prompt replaces hours of tab-switching across flights, hotels, and notes.",
  "Follow-up messages refine the same thread — no restarting from scratch.",
  "Live tool context when APIs cooperate; clear notes when they do not.",
  "Works on mobile-friendly web — no app install required.",
  "Transparent tiers: you know limits before you generate.",
  "Built for South Asia budgets — INR-friendly copy and rounding.",
] as const;

const DISADVANTAGES = [
  {
    title: "We do not book tickets for you",
    text: "TripMate plans and suggests — you complete purchases on airline and hotel sites.",
  },
  {
    title: "Flight prices are not guaranteed",
    text: "Live route data may omit fares or mismatch your city; always verify before paying.",
  },
  {
    title: "Pro billing is not live yet",
    text: "Stripe and higher limits ship in a later sprint. Free and guest modes work today.",
  },
  {
    title: "AI can miss niche requests",
    text: "Very unusual visas, medical travel, or multi-country visas may need human expertise.",
  },
] as const;

const PRICING_FAQ = [
  {
    q: "Can I use TripMate without paying?",
    a: "Yes. Guest mode and the free account both cost ₹0. Pro is optional when it launches.",
  },
  {
    q: "What counts as one plan?",
    a: "Each full generation run (search → itinerary → final answer) counts toward monthly limits on saved accounts.",
  },
  {
    q: "Will guest plans sync to my phone?",
    a: "Guest chats stay in your browser on that device. Sign up to sync across devices.",
  },
] as const;

export default function PricingContent() {
  return (
    <div className="pricing-page">
      <section className="pricing-hero-wrap" aria-labelledby="pricing-hero-title">
        <div className="pricing-hero">
          <Image
            src="/home/hero/hero-swiss.jpg"
            alt=""
            fill
            priority
            className="pricing-hero-img"
            sizes="100vw"
          />
          <div className="pricing-hero-overlay" aria-hidden />
          <Reveal className="pricing-hero-content">
            <p className="pricing-hero-kicker">Simple, honest pricing</p>
            <h1 id="pricing-hero-title" className="pricing-hero-title">
              Start free. <span className="text-glow text-glow--accent">Upgrade</span> when you travel more.
            </h1>
            <p className="pricing-hero-lead">
              Try the full multi-agent planner as a guest, save trips on a free account, or join the Pro waitlist for
              higher limits — no surprise fees on day one.
            </p>
            <div className="pricing-hero-actions">
              <Link href="/planner" className="send-btn home-cta-primary btn-shine">
                Try planner now
              </Link>
              <Link href="/contact" className="copy-btn home-cta-secondary pricing-hero-ghost">
                Ask about teams
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <div className="app-container pricing-page-body">
        {/* Section 2 — Plans */}
        <section className="pricing-section" aria-labelledby="pricing-plans-title">
          <Reveal>
            <h2 id="pricing-plans-title" className="pricing-section-title pricing-section-title--center">
              Choose your tier
            </h2>
            <p className="pricing-section-lead pricing-section-lead--center">
              Billing for Pro is coming soon. Until then, guest and free account tiers are fully usable.
            </p>
            <div className="pricing-plans-grid">
              {PLANS.map((plan) => (
                <article
                  key={plan.id}
                  className={`pricing-plan-card${plan.highlight ? " pricing-plan-card--featured" : ""}`}
                >
                  <div className="pricing-plan-top">
                    <span className={`pricing-plan-badge${plan.highlight ? "" : " pricing-plan-badge--muted"}`}>
                      {plan.badge}
                    </span>
                  </div>
                  <h3 className="pricing-plan-name">{plan.name}</h3>
                  <p className="pricing-plan-price">
                    <span>{plan.price}</span>
                    <small>{plan.period}</small>
                  </p>
                  <ul className="pricing-plan-features">
                    {plan.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                  <Link className={`${plan.ctaClass} pricing-plan-cta`} href={plan.cta.href}>
                    {plan.cta.label}
                  </Link>
                </article>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Section 3 — Benefits */}
        <section className="pricing-section pricing-benefits" aria-labelledby="pricing-benefits-title">
          <Reveal>
            <p className="pricing-section-kicker">Why travellers like it</p>
            <h2 id="pricing-benefits-title" className="pricing-section-title pricing-section-title--center">
              Benefits at every tier
            </h2>
            <div className="pricing-benefits-grid">
              {BENEFITS.map((item) => (
                <article key={item.title} className="pricing-benefit-card">
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Section 4 — Advantages */}
        <section className="pricing-section pricing-advantages" aria-labelledby="pricing-adv-title">
          <Reveal>
            <div className="pricing-split">
              <div>
                <h2 id="pricing-adv-title" className="pricing-section-title">
                  Advantages
                </h2>
                <p className="pricing-section-lead">
                  What you gain versus spreadsheets, generic chatbots, or endless OTA tabs.
                </p>
                <ul className="pricing-pro-list">
                  {ADVANTAGES.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
              <figure className="pricing-split-figure">
                <Image
                  src="/destinations/japan.jpg"
                  alt="Traveller planning with a scenic Japan backdrop"
                  width={520}
                  height={390}
                  className="pricing-split-img"
                />
              </figure>
            </div>
          </Reveal>
        </section>

        {/* Section 5 — Disadvantages (honest) */}
        <section className="pricing-section pricing-limitations" aria-labelledby="pricing-limit-title">
          <Reveal>
            <h2 id="pricing-limit-title" className="pricing-section-title pricing-section-title--center">
              Honest limitations
            </h2>
            <p className="pricing-section-lead pricing-section-lead--center">
              We would rather be upfront than over-promise. Here is what TripMate is not — yet.
            </p>
            <div className="pricing-limit-grid">
              {DISADVANTAGES.map((item) => (
                <article key={item.title} className="pricing-limit-card">
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Section 6 — FAQ + CTA */}
        <section className="pricing-section pricing-faq-section" aria-labelledby="pricing-faq-title">
          <Reveal>
            <h2 id="pricing-faq-title" className="pricing-section-title">
              Pricing FAQ
            </h2>
            <dl className="pricing-faq-list">
              {PRICING_FAQ.map((item) => (
                <div key={item.q} className="pricing-faq-item">
                  <dt>{item.q}</dt>
                  <dd>{item.a}</dd>
                </div>
              ))}
            </dl>
            <div className="pricing-final-cta">
              <div>
                <h3 className="pricing-final-cta-title">Still deciding?</h3>
                <p className="pricing-final-cta-text">
                  Run one real trip prompt in guest mode — then create a free account only if you want saves.
                </p>
              </div>
              <div className="pricing-final-cta-actions">
                <Link href="/planner" className="send-btn home-cta-primary">
                  Generate a plan
                </Link>
                <Link href="/about" className="copy-btn home-cta-secondary">
                  How TripMate works
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </div>
    </div>
  );
}