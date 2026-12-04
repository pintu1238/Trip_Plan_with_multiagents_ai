"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { loginUser, registerUser } from "@/lib/api";
import { GUEST_MESSAGES_KEY, GUEST_THREAD_KEY, setSession, USER_THREAD_KEY } from "@/lib/auth";

type Mode = "login" | "register";

type AuthFormProps = {
  mode: Mode;
};

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isRegister = mode === "register";

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = isRegister
        ? await registerUser(name.trim(), email.trim(), password)
        : await loginUser(email.trim(), password);

      setSession(result.access_token, result.user);
      localStorage.removeItem(GUEST_THREAD_KEY);
      localStorage.removeItem(GUEST_MESSAGES_KEY);
      localStorage.removeItem(USER_THREAD_KEY);
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app-container auth-page">
      <section className="auth-card">
        <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
        <p className="auth-subtitle">
          {isRegister
            ? "Sign up with name, email and password to use TripMate AI."
            : "Log in to generate AI travel plans."}
        </p>

        <form className="auth-form" onSubmit={(e) => void onSubmit(e)}>
          {isRegister ? (
            <label className="auth-field">
              <span>Name</span>
              <input
                type="text"
                name="name"
                autoComplete="name"
                required
                minLength={1}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </label>
          ) : null}

          <label className="auth-field">
            <span>Email</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isRegister ? "At least 8 characters" : "Your password"}
            />
          </label>

          <button type="submit" className="send-btn auth-submit" disabled={loading}>
            {loading ? "Please wait…" : isRegister ? "Sign up" : "Log in"}
          </button>
        </form>

        {error ? <p className="error-box auth-error">{error}</p> : null}

        <p className="auth-switch">
          {isRegister ? (
            <>
              Already have an account? <Link href="/login">Log in</Link>
            </>
          ) : (
            <>
              New here? <Link href="/register">Create an account</Link>
            </>
          )}
        </p>

        <p className="auth-switch">
          <Link href="/">← Back to home</Link>
        </p>
      </section>
    </main>
  );
}