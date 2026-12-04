"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import MarkdownContent from "@/components/MarkdownContent";
import TripIcon from "@/components/TripIcon";
import { assistantChatPreview, simplifyPlanForDisplay } from "@/lib/planDisplay";
import { checkHealth, fetchTripByThread, planTravel } from "@/lib/api";
import {
  GUEST_MESSAGES_KEY,
  GUEST_THREAD_KEY,
  USER_THREAD_KEY,
  isLoggedIn,
} from "@/lib/auth";

const QUICK_PROMPTS = [
  {
    label: "Japan Trip",
    text: "Plan a complete 7 days Japan trip from Bangladesh including flights, hotels and sightseeing under 2 lakhs.",
  },
  {
    label: "Dubai Trip",
    text: "Plan a 5 days Dubai trip from Dhaka with flights, hotels and sightseeing.",
  },
  {
    label: "Thailand Trip",
    text: "Plan a 7 days Thailand trip from Bangladesh with budget hotels and sightseeing.",
  },
  {
    label: "Global Flights",
    text: "Give me all country flight info.",
  },
] as const;

const LOADING_STEPS = [
  "Searching flights & hotels in parallel…",
  "Drafting day-by-day itinerary…",
  "Assembling your final travel plan…",
] as const;

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type TravelPlannerProps = {
  initialThreadId?: string | null;
  initialPrompt?: string | null;
  initialAutostart?: boolean;
};

function newId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function TravelPlanner({
  initialThreadId = null,
  initialPrompt = null,
  initialAutostart = false,
}: TravelPlannerProps) {
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [apiOnline, setApiOnline] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [flightPreview, setFlightPreview] = useState<string | null>(null);
  const [hotelPreview, setHotelPreview] = useState<string | null>(null);
  const [copyLabel, setCopyLabel] = useState("Copy last plan");
  const [pdfPreparing, setPdfPreparing] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [guestMode, setGuestMode] = useState(true);
  const resultSectionRef = useRef<HTMLElement>(null);
  const pdfContentRef = useRef<HTMLDivElement>(null);
  const resultBoxRef = useRef<HTMLDivElement>(null);

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  const displayPlan = lastAssistant ? simplifyPlanForDisplay(lastAssistant.content) : "";

  const threadKey = loggedIn ? USER_THREAD_KEY : GUEST_THREAD_KEY;

  useEffect(() => {
    setLoggedIn(isLoggedIn());
  }, []);

  const loadThreadHistory = useCallback(async (tid: string) => {
    if (!isLoggedIn() || tid.startsWith("guest_")) return;
    try {
      const trip = await fetchTripByThread(tid);
      if (!trip?.answer) return;
      setMessages([
        { id: newId(), role: "user", content: trip.prompt },
        { id: newId(), role: "assistant", content: trip.answer },
      ]);
      const meta = trip.metadata as { flight_results?: string; hotel_results?: string };
      setFlightPreview(meta?.flight_results ?? null);
      setHotelPreview(meta?.hotel_results ?? null);
    } catch {
      /* new or empty thread */
    }
  }, []);

  useEffect(() => {
    const authed = isLoggedIn();
    setLoggedIn(authed);
    setGuestMode(!authed);
    const key = authed ? USER_THREAD_KEY : GUEST_THREAD_KEY;

    if (!authed) {
      const raw = localStorage.getItem(GUEST_MESSAGES_KEY);
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as ChatMessage[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setMessages(parsed);
          }
        } catch {
          /* ignore */
        }
      }
    }

    if (initialThreadId) {
      setThreadId(initialThreadId);
      localStorage.setItem(key, initialThreadId);
      if (authed) void loadThreadHistory(initialThreadId);
      return;
    }

    const stored = localStorage.getItem(key);
    if (stored) {
      setThreadId(stored);
      if (authed) void loadThreadHistory(stored);
    }
  }, [initialThreadId, loadThreadHistory]);

  useEffect(() => {
    if (loggedIn || messages.length === 0) return;
    localStorage.setItem(GUEST_MESSAGES_KEY, JSON.stringify(messages));
  }, [messages, loggedIn]);

  useEffect(() => {
    let cancelled = false;
    const ping = async () => {
      try {
        const health = await checkHealth();
        if (!cancelled && (health.status === "ok" || health.status === "degraded")) {
          setApiOnline(true);
        }
      } catch {
        if (!cancelled) setApiOnline(false);
      }
    };
    void ping();
    const interval = setInterval(() => void ping(), 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (!loading) return;
    setLoadingStep(0);
    const timer = setInterval(() => {
      setLoadingStep((s) => (s + 1) % LOADING_STEPS.length);
    }, 2200);
    return () => clearInterval(timer);
  }, [loading]);

  const startNewTrip = () => {
    setThreadId(null);
    setMessages([]);
    setFlightPreview(null);
    setHotelPreview(null);
    setUserInput("");
    setError(null);
    localStorage.removeItem(threadKey);
    if (!loggedIn) localStorage.removeItem(GUEST_MESSAGES_KEY);
  };

  const sendMessage = useCallback(async (overrideMessage?: string) => {
    setError(null);
    const message = (overrideMessage ?? userInput).trim();
    if (!message) {
      setError("Please enter your travel request first.");
      return;
    }

    setMessages((prev) => [...prev, { id: newId(), role: "user", content: message }]);
    setUserInput("");
    setLoading(true);

    try {
      const data = await planTravel(message, threadId);
      setApiOnline(true);

      const newThreadId = data.thread_id ?? threadId;
      if (newThreadId) {
        setThreadId(newThreadId);
        localStorage.setItem(threadKey, newThreadId);
      }

      setGuestMode(data.mode === "guest" || !data.saved);

      const answer = data.answer ?? "";
      setMessages((prev) => [...prev, { id: newId(), role: "assistant", content: answer }]);
      setFlightPreview(data.flight_results?.trim() ? data.flight_results : null);
      setHotelPreview(data.hotel_results?.trim() ? data.hotel_results : null);

      requestAnimationFrame(() => {
        resultSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Request failed.";
      setMessages((prev) => prev.filter((m) => m.content !== message || m.role !== "user"));
      setUserInput(message);
      setError(
        msg.includes("fetch") || msg.includes("reachable")
          ? "Backend not running. Start it with: python app.py"
          : msg.includes("log in")
            ? "Session expired. Please log in again."
            : msg,
      );
    } finally {
      setLoading(false);
    }
  }, [userInput, threadId, threadKey]);

  const autostartDone = useRef(false);

  useEffect(() => {
    if (initialPrompt) {
      setUserInput(initialPrompt);
    }
  }, [initialPrompt]);

  useEffect(() => {
    if (!initialAutostart || !initialPrompt || autostartDone.current) return;
    autostartDone.current = true;
    const timer = window.setTimeout(() => void sendMessage(initialPrompt), 50);
    return () => window.clearTimeout(timer);
  }, [initialAutostart, initialPrompt, sendMessage]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === "Enter") void sendMessage();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [sendMessage]);

  const copyResult = async () => {
    const text = resultBoxRef.current?.innerText;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopyLabel("Copied!");
      setTimeout(() => setCopyLabel("Copy last plan"), 1400);
    } catch {
      setError("Could not copy result.");
    }
  };

  const downloadPDF = async () => {
    const pdfContent = pdfContentRef.current;
    if (!lastAssistant?.content || !pdfContent) {
      setError("No travel plan available to download.");
      return;
    }
    setPdfPreparing(true);
    pdfContent.classList.add("pdf-export-surface");
    try {
      const html2pdf = (await import("html2pdf.js")).default;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await html2pdf()
        .set({
          margin: 0.5,
          filename: "ai-travel-plan.pdf",
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
          jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
          pagebreak: { mode: ["avoid-all", "css", "legacy"] },
        } as any)
        .from(pdfContent)
        .save();
    } catch {
      setError("Could not download PDF.");
    } finally {
      pdfContent.classList.remove("pdf-export-surface");
      setPdfPreparing(false);
    }
  };

  return (
    <main className="app-container planner-page">
      <section className="hero-section planner-hero">
        <div className="badge badge--with-icon">
          <TripIcon name="plane" size={16} className="badge-icon" />
          <span>
            {loggedIn ? "Signed in — plans save to your dashboard" : "Guest mode — no sign-up needed"}
          </span>
        </div>
        <h1>AI Travel Planner</h1>
        <p>
          Ask in plain language and follow up on the same thread.{" "}
          {loggedIn ? (
            <Link href="/dashboard">View saved trips</Link>
          ) : (
            <Link href="/register">Sign up free</Link>
          )}{" "}
          to keep history in the cloud.
        </p>
      </section>

      {!loggedIn ? (
        <aside className="guest-banner">
          <div>
            <strong>Using as guest</strong>
            <p>Chat stays in this browser. Create a free account to save trips and open them on any device.</p>
          </div>
          <Link className="send-btn guest-banner-cta" href="/register">
            Save my trips
          </Link>
        </aside>
      ) : null}

      <section className="planner-card planner-card--main">
        <div className="card-header">
          <div>
            <h2>Your conversation</h2>
            <p>
              {threadId ? (
                <>
                  Thread active. <button type="button" className="thread-reset" onClick={startNewTrip}>New trip</button>
                </>
              ) : (
                "New thread will start on your first message."
              )}
            </p>
          </div>
          <div className={`status-pill ${apiOnline ? "status-pill--online" : "status-pill--offline"}`}>
            <span className="status-dot" />
            {apiOnline ? "API connected" : "API offline"}
          </div>
        </div>

        <nav className="agent-progress" aria-label="Agent pipeline">
          <span className="agent-step agent-step--on">1. Search</span>
          <span className="agent-step agent-step--on">2. Itinerary</span>
          <span className="agent-step agent-step--on">3. Final plan</span>
        </nav>

        <ul className="chat-thread">
          {messages.length === 0 ? (
            <li className="chat-empty">No messages yet — try a quick prompt below.</li>
          ) : (
            messages.map((msg) => (
              <li key={msg.id} className={`chat-bubble chat-bubble--${msg.role}`}>
                <span className="chat-role">{msg.role === "user" ? "You" : "TripMate"}</span>
                {msg.role === "assistant" ? (
                  <MarkdownContent>{assistantChatPreview(msg.content)}</MarkdownContent>
                ) : (
                  <p>{msg.content}</p>
                )}
              </li>
            ))
          )}
          {loading ? (
            <li className="chat-bubble chat-bubble--assistant chat-bubble--loading">
              <span className="chat-role">TripMate</span>
              <span className="loader" aria-hidden />
              <p>{LOADING_STEPS[loadingStep]}</p>
            </li>
          ) : null}
        </ul>

        <div className="input-area">
          <textarea
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Plan a 7-day Japan trip from Dhaka under 2 lakhs…"
            rows={3}
          />
          <button type="button" className="send-btn" disabled={loading} onClick={() => void sendMessage()}>
            {loading ? "Working…" : threadId ? "Send follow-up" : "Generate plan"}
          </button>
        </div>

        <div className="quick-prompts">
          {QUICK_PROMPTS.map((prompt) => (
            <button key={prompt.label} type="button" onClick={() => setUserInput(prompt.text)}>
              {prompt.label}
            </button>
          ))}
        </div>
      </section>

      {lastAssistant ? (
        <section ref={resultSectionRef} className="result-section">
          <div className="result-header">
            <div>
              <h2>Latest plan</h2>
              <p className="thread-info">
                {guestMode ? "Guest session (not saved to account)" : "Saved to your account"} ·{" "}
                {threadId ?? "-"}
              </p>
            </div>
            <div className="result-actions">
              <button type="button" className="copy-btn" onClick={() => void copyResult()}>
                {copyLabel}
              </button>
              <button
                type="button"
                className="download-btn"
                disabled={pdfPreparing}
                onClick={() => void downloadPDF()}
              >
                {pdfPreparing ? "Preparing PDF…" : "Download PDF"}
              </button>
            </div>
          </div>
          <div ref={pdfContentRef} className="pdf-content">
            <h1 className="pdf-title">AI Travel Plan</h1>
            <div ref={resultBoxRef} className="result-box">
              <MarkdownContent>{displayPlan}</MarkdownContent>
            </div>
          </div>
        </section>
      ) : null}

      {error ? <section className="error-box">{error}</section> : null}
    </main>
  );
}