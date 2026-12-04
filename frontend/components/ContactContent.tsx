"use client";

import Image from "next/image";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import Reveal from "@/components/Reveal";
import TripIcon from "@/components/TripIcon";

export const CONTACT_INFO = {
  brand: "TripMate AI",
  contactPerson: "TripMate AI Support",
  phoneDisplay: "+91 62849 29772",
  phoneTel: "+916284929772",
  addressLines: ["TripMate AI", "Kolkata, West Bengal", "India — 700001"],
  hours: "Monday – Saturday, 10:00 AM – 6:00 PM (IST)",
  responseNote: "We usually reply within 2–3 business days. For planner issues, mention guest or account email.",
} as const;

const HELP_TOPICS = [
  {
    title: "Using the planner",
    text: "Ask how guest mode works, follow-up threads, or PDF export — we'll walk you through it.",
  },
  {
    title: "Accounts & saved trips",
    text: "Sign-up, login, or syncing trips to your dashboard — include your account email if signed in.",
  },
  {
    title: "Partnerships & press",
    text: "Collaborations, integrations, or media — tell us about your audience and timeline.",
  },
] as const;

const FAQ_STRIP = [
  { q: "Is the planner really free to try?", a: "Yes. Guest mode needs no sign-up. Create an account when you want trips saved." },
  { q: "Can I call instead of the form?", a: `Yes — ring us at ${CONTACT_INFO.phoneDisplay} during office hours.` },
  { q: "Do you book tickets for me?", a: "We help you plan. You book flights and hotels with providers you choose." },
] as const;

export default function ContactContent() {
  return (
    <div className="contact-page">
      <section className="contact-hero-wrap" aria-labelledby="contact-hero-title">
        <div className="contact-hero">
          <Image
            src="/home/hero/hero-dubai.jpg"
            alt=""
            fill
            priority
            className="contact-hero-img"
            sizes="100vw"
          />
          <div className="contact-hero-overlay" aria-hidden />
          <Reveal className="contact-hero-content">
            <p className="contact-hero-kicker">We&apos;re here to help</p>
            <h1 id="contact-hero-title" className="contact-hero-title">
              Let&apos;s talk about your <span className="text-glow text-glow--accent">next trip</span>
            </h1>
            <p className="contact-hero-lead">
              Questions, feedback, or partnership ideas — send a message or call us directly. Every note is read by a
              real person on the TripMate team.
            </p>
          </Reveal>
        </div>
      </section>

      <div className="app-container contact-page-body">
        {/* Section 1 — Direct contact */}
        <section className="contact-section" aria-labelledby="contact-details-title">
          <Reveal>
            <h2 id="contact-details-title" className="contact-section-title contact-section-title--center">
              Reach us directly
            </h2>
            <p className="contact-section-lead contact-section-lead--center">
              Prefer a call or want our office details? Use the details below — or skip straight to the form.
            </p>
            <div className="contact-details-grid">
              <article className="contact-detail-card contact-detail-card--highlight">
                <span className="contact-detail-icon" aria-hidden>
                  <TripIcon name="location" size={22} />
                </span>
                <h3>Address</h3>
                <p className="contact-detail-name">{CONTACT_INFO.contactPerson}</p>
                {CONTACT_INFO.addressLines.map((line) => (
                  <p key={line} className="contact-detail-line">
                    {line}
                  </p>
                ))}
              </article>
              <article className="contact-detail-card">
                <span className="contact-detail-icon" aria-hidden>
                  <TripIcon name="phone" size={22} />
                </span>
                <h3>Phone</h3>
                <p className="contact-detail-line">
                  <a href={`tel:${CONTACT_INFO.phoneTel}`} className="contact-phone-link">
                    {CONTACT_INFO.phoneDisplay}
                  </a>
                </p>
                <p className="contact-detail-muted">{CONTACT_INFO.hours}</p>
              </article>
              <article className="contact-detail-card">
                <span className="contact-detail-icon" aria-hidden>
                  <TripIcon name="mail" size={22} />
                </span>
                <h3>Message us</h3>
                <p className="contact-detail-line">Use the form below — fastest for attachments and long requests.</p>
                <p className="contact-detail-muted">{CONTACT_INFO.responseNote}</p>
              </article>
            </div>
          </Reveal>
        </section>

        {/* Section 2 — How we can help */}
        <section className="contact-section contact-help" aria-labelledby="contact-help-title">
          <Reveal>
            <p className="contact-section-kicker">Before you write</p>
            <h2 id="contact-help-title" className="contact-section-title contact-section-title--center">
              How we can help
            </h2>
            <div className="contact-help-grid">
              {HELP_TOPICS.map((item) => (
                <article key={item.title} className="contact-help-card">
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Section 3 — Form */}
        <section className="contact-section contact-form-section" aria-labelledby="contact-form-title">
          <Reveal>
            <div className="contact-form-layout">
              <div className="planner-card contact-card contact-card--wide">
                <h2 id="contact-form-title" className="contact-section-title">
                  Send a message
                </h2>
                <p className="contact-section-lead">
                  Tell us what you need. Include trip destination and dates if your question is about a specific plan.
                </p>
                <ContactForm />
              </div>
              <aside className="contact-form-aside">
                <figure className="contact-aside-figure">
                  <Image
                    src="/destinations/singapore.jpg"
                    alt="City waterfront at sunset"
                    width={480}
                    height={360}
                    className="contact-aside-img"
                  />
                </figure>
                <div className="contact-aside-box">
                  <h3>Office hours</h3>
                  <p>{CONTACT_INFO.hours}</p>
                  <p>
                    Call{" "}
                    <a href={`tel:${CONTACT_INFO.phoneTel}`} className="contact-phone-link">
                      {CONTACT_INFO.phoneDisplay}
                    </a>
                  </p>
                  <p className="contact-aside-address">
                    {CONTACT_INFO.addressLines.join(", ")}
                  </p>
                </div>
              </aside>
            </div>
          </Reveal>
        </section>

        {/* Section 4 — Quick answers + CTA */}
        <section className="contact-section contact-faq-strip" aria-labelledby="contact-faq-title">
          <Reveal>
            <h2 id="contact-faq-title" className="contact-section-title">
              Quick answers
            </h2>
            <dl className="contact-faq-list">
              {FAQ_STRIP.map((item) => (
                <div key={item.q} className="contact-faq-item">
                  <dt>{item.q}</dt>
                  <dd>{item.a}</dd>
                </div>
              ))}
            </dl>
            <div className="contact-cta-banner">
              <div>
                <h3 className="contact-cta-title">Rather plan than wait?</h3>
                <p className="contact-cta-text">Open the AI planner — no sign-up needed for your first trip.</p>
              </div>
              <Link href="/planner" className="send-btn home-cta-primary">
                Try planner free
              </Link>
            </div>
          </Reveal>
        </section>
      </div>
    </div>
  );
}