"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

export type HeroAlign = "left" | "center" | "right";

export type HeroSlide = {
  id: string;
  image: string;
  label: string;
  alt: string;
  badge: string;
  titleBefore: string;
  titleAccent: string;
  titleAfter?: string;
  lead: string;
  align: HeroAlign;
};

const DEFAULT_SLIDES: HeroSlide[] = [
  {
    id: "dubai",
    image: "/home/hero/hero-dubai.jpg",
    label: "Dubai · skylines & desert escapes",
    alt: "Dubai marina at night",
    badge: "Gulf escapes · AI planned",
    titleBefore: "Sky-high",
    titleAccent: "Dubai",
    titleAfter: "from one prompt",
    lead: "Marina towers, desert camps, and smart hotel picks — your agents sketch flights and nights under the skyline.",
    align: "center",
  },
  {
    id: "kyoto",
    image: "/home/hero/hero-kyoto.jpg",
    label: "Kyoto · temples & lantern nights",
    alt: "Kyoto temple at dusk",
    badge: "Japan · culture & calm",
    titleBefore: "Lantern-lit",
    titleAccent: "Kyoto",
    titleAfter: "itineraries",
    lead: "Temple mornings, tea districts, and ryokan areas — day-by-day routes tuned to your pace and budget.",
    align: "left",
  },
  {
    id: "maldives",
    image: "/home/hero/hero-maldives.jpg",
    label: "Maldives · reefs & slow island time",
    alt: "Maldives sunset overwater",
    badge: "Islands · honeymoon ready",
    titleBefore: "Slow",
    titleAccent: "Maldives",
    titleAfter: "days, sorted",
    lead: "Overwater stays, reef time, and transfer-aware plans — flights plus island nights without the spreadsheet.",
    align: "right",
  },
  {
    id: "swiss",
    image: "/home/hero/hero-swiss.jpg",
    label: "Switzerland · peaks & rail views",
    alt: "Swiss Alps at sunrise",
    badge: "Alps · rail & peaks",
    titleBefore: "Swiss",
    titleAccent: "summits",
    titleAfter: "on your schedule",
    lead: "Alpine bases, scenic legs, and lodge picks — three agents build a crisp plan you can share or export.",
    align: "center",
  },
  {
    id: "nyc",
    image: "/home/hero/hero-nyc.jpg",
    label: "New York · energy & city breaks",
    alt: "New York skyline at night",
    badge: "City breaks · weekend mode",
    titleBefore: "Own the",
    titleAccent: "NYC",
    titleAfter: "night",
    lead: "Neighborhood hops, show nights, and flight windows — a city break brief in minutes, not hours of tabs.",
    align: "right",
  },
  {
    id: "bali",
    image: "/home/hero/hero-bali.jpg",
    label: "Bali · terraces & sunset coast",
    alt: "Bali rice terraces",
    badge: "Bali · surf & temples",
    titleBefore: "Bali",
    titleAccent: "terraces",
    titleAfter: "to tide pools",
    lead: "Rice fields, coast drives, and villa areas — layered days with hotels and routes your agents argue out for you.",
    align: "left",
  },
];

const INTERVAL_MS = 2800;

type HeroCarouselProps = {
  slides?: HeroSlide[];
};

export default function HeroCarousel({ slides = DEFAULT_SLIDES }: HeroCarouselProps) {
  const [index, setIndex] = useState(0);
  const count = slides.length;

  const next = useCallback(() => {
    setIndex((i) => (i + 1) % count);
  }, [count]);

  useEffect(() => {
    const timer = window.setInterval(next, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [next]);

  const active = slides[index];

  return (
    <section
      className={`landing-hero-carousel landing-hero-carousel--align-${active.align}`}
      aria-label="Trip inspiration"
    >
      <div className="landing-hero-slides" aria-hidden>
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            className={`landing-hero-slide${i === index ? " landing-hero-slide--active" : ""}`}
          >
            <Image
              src={slide.image}
              alt=""
              fill
              priority={i === 0}
              sizes="100vw"
              className="landing-hero-slide-img"
            />
          </div>
        ))}
      </div>

      <div className="landing-hero-overlay" aria-hidden />

      <p className="landing-hero-destination" key={`label-${active.id}`}>
        <span className="landing-hero-destination-dot" />
        {active.label}
      </p>

      <div
        key={active.id}
        className={`landing-hero-content landing-hero-content--${active.align}`}
      >
        <div className="badge landing-badge-anim">{active.badge}</div>
        <h1 className="landing-title">
          {active.titleBefore}{" "}
          <span className="text-glow text-glow--accent">{active.titleAccent}</span>
          {active.titleAfter ? ` ${active.titleAfter}` : null}
        </h1>
        <p className="landing-lead">{active.lead}</p>
        <div className="home-cta landing-hero-cta">
          <Link className="send-btn home-cta-primary btn-shine" href="/planner">
            Try planner — free, no sign-up
          </Link>
          {active.align === "center" ? (
            <Link className="copy-btn home-cta-secondary landing-hero-cta-secondary" href="/register">
              Save trips to account
            </Link>
          ) : null}
        </div>
      </div>

      <div className="landing-hero-dots" role="tablist" aria-label="Hero slides">
        {slides.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={slide.alt}
            className={`landing-hero-dot${i === index ? " landing-hero-dot--active" : ""}`}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </section>
  );
}