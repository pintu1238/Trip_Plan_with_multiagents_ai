"use client";

import { useState } from "react";

export default function FooterNewsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("err");
      return;
    }
    setStatus("ok");
    setEmail("");
  };

  return (
    <div className="marketing-footer-col marketing-footer-col--newsletter">
      <h3 className="marketing-footer-heading">Subscribe to our emails</h3>
      <p className="marketing-footer-copy">
        Early access to curated trips, new destinations, and travel tips. No spam.
      </p>
      <form className="marketing-footer-form" onSubmit={onSubmit}>
        <label className="sr-only" htmlFor="footer-email">
          Email
        </label>
        <input
          id="footer-email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status !== "idle") setStatus("idle");
          }}
          className="marketing-footer-input"
        />
        <button type="submit" className="marketing-footer-signup">
          Sign up
        </button>
      </form>
      {status === "ok" ? (
        <p className="marketing-footer-form-msg marketing-footer-form-msg--ok">Thanks — you&apos;re on the list.</p>
      ) : null}
      {status === "err" ? (
        <p className="marketing-footer-form-msg marketing-footer-form-msg--err">Enter a valid email.</p>
      ) : null}
    </div>
  );
}