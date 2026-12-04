"use client";

const PARTICLE_COUNT = 28;

export default function SiteAmbient() {
  return (
    <div className="site-ambient" aria-hidden>
      <div className="ambient-base" />
      <div className="ambient-aurora ambient-aurora--a" />
      <div className="ambient-aurora ambient-aurora--b" />
      <div className="ambient-shimmer" />
      <div className="orb orb-a" />
      <div className="orb orb-b" />
      <div className="orb orb-c" />
      <div className="orb orb-d" />
      <div className="grid-glow" />
      <div className="sparkle-field" />
      <div className="ambient-particles">
        {Array.from({ length: PARTICLE_COUNT }, (_, i) => (
          <span
            key={i}
            className="particle"
            style={
              {
                "--i": i,
                "--x": `${(i * 37 + 11) % 100}%`,
                "--y": `${(i * 53 + 7) % 100}%`,
                "--d": `${14 + (i % 5) * 6}s`,
                "--delay": `${(i % 7) * -1.4}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <div className="ambient-noise" />
      <div className="ambient-vignette" />
    </div>
  );
}