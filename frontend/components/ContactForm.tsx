"use client";

import { FormEvent, useState } from "react";
import { submitContact } from "@/lib/api";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const res = await submitContact({ name, email, subject, message });
      setSuccess(res.message);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send message.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="contact-form" onSubmit={(e) => void onSubmit(e)}>
      <label className="auth-field">
        <span>Name</span>
        <input value={name} onChange={(e) => setName(e.target.value)} required minLength={1} />
      </label>
      <label className="auth-field">
        <span>Email</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label className="auth-field">
        <span>Subject</span>
        <input value={subject} onChange={(e) => setSubject(e.target.value)} required minLength={1} />
      </label>
      <label className="auth-field">
        <span>Message</span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          minLength={10}
          rows={5}
          className="contact-textarea"
        />
      </label>
      <button type="submit" className="send-btn auth-submit" disabled={loading}>
        {loading ? "Sending…" : "Send message"}
      </button>
      {success ? <p className="settings-saved">{success}</p> : null}
      {error ? <p className="error-box">{error}</p> : null}
    </form>
  );
}