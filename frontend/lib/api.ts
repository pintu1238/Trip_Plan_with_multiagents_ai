/** Same-origin paths are proxied to FastAPI via `next.config.ts` rewrites. */

import { getAccessToken } from "@/lib/auth";

function apiBase(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;
  if (url) {
    return url.replace(/\/$/, "");
  }
  return "";
}

export type TravelResponse = {
  success: boolean;
  trip_id?: string;
  thread_id?: string;
  answer?: string;
  flight_results?: string;
  hotel_results?: string;
  itinerary?: string;
  llm_calls?: number;
  agents_run?: string[];
  mode?: "guest" | "user";
  saved?: boolean;
  error?: string;
};

export type HealthResponse = {
  status: string;
  message: string;
  database?: string;
  checks?: {
    database?: string;
    langgraph?: string;
  };
};

export type TripSummary = {
  id: string;
  thread_id: string;
  title: string;
  prompt: string;
  llm_calls: number;
  created_at: string;
  updated_at: string;
};

export type TripDetail = TripSummary & {
  answer: string | null;
  metadata: Record<string, unknown>;
};

export type UsageSummary = {
  travel_plans_this_month: number;
  plan_tier: string;
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  default_origin_iata: string;
  created_at: string;
};

export type AuthResponse = {
  success?: boolean;
  access_token: string;
  token_type: string;
  expires_in_hours: number;
  user: AuthUser;
  error?: string;
  detail?: string;
};

function authHeaders(): HeadersInit {
  const headers: HeadersInit = { "Content-Type": "application/json" };
  const token = getAccessToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function readError(response: Response, data: Record<string, unknown>): Promise<string> {
  if (typeof data.error === "string") return data.error;
  const detail = data.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { msg?: string };
    return first.msg ?? "Request failed.";
  }
  return `Request failed (${response.status}).`;
}

export async function checkHealth(): Promise<HealthResponse> {
  const response = await fetch(`${apiBase()}/api/health/live`, {
    method: "GET",
    cache: "no-store",
    signal: AbortSignal.timeout(2500),
  });

  if (!response.ok) {
    throw new Error("Backend is not reachable.");
  }

  return response.json() as Promise<HealthResponse>;
}

export async function registerUser(
  name: string,
  email: string,
  password: string,
): Promise<AuthResponse> {
  const response = await fetch(`${apiBase()}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });

  const data = (await response.json()) as AuthResponse & { detail?: unknown };
  if (!response.ok || !data.access_token) {
    throw new Error(await readError(response, data as Record<string, unknown>));
  }
  return data;
}

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  const response = await fetch(`${apiBase()}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = (await response.json()) as AuthResponse;
  if (!response.ok || !data.access_token) {
    throw new Error(await readError(response, data as Record<string, unknown>));
  }
  return data;
}

export async function updateProfile(payload: {
  name?: string;
  default_origin_iata?: string;
}): Promise<AuthUser> {
  const response = await fetch(`${apiBase()}/api/auth/profile`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = (await response.json()) as { success?: boolean; user?: AuthUser; detail?: string };
  if (!response.ok || !data.user) {
    throw new Error(data.detail ?? "Could not update profile.");
  }
  return data.user;
}

export async function fetchTripByThread(threadId: string): Promise<TripDetail | null> {
  const response = await fetch(`${apiBase()}/api/trips/by-thread/${encodeURIComponent(threadId)}`, {
    method: "GET",
    headers: authHeaders(),
    cache: "no-store",
  });
  if (response.status === 404) return null;
  const data = (await response.json()) as { success?: boolean; trip?: TripDetail; detail?: string };
  if (!response.ok || !data.trip) {
    throw new Error(data.detail ?? "Could not load trip.");
  }
  return data.trip;
}

export async function fetchMe(): Promise<AuthUser> {
  const response = await fetch(`${apiBase()}/api/auth/me`, {
    method: "GET",
    headers: authHeaders(),
    cache: "no-store",
  });

  const data = (await response.json()) as { success?: boolean; user?: AuthUser; detail?: string };
  if (!response.ok || !data.user) {
    throw new Error(data.detail ?? "Session expired.");
  }
  return data.user;
}

export async function planTravel(
  message: string,
  threadId: string | null,
): Promise<TravelResponse> {
  const response = await fetch(`${apiBase()}/api/travel`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      message,
      thread_id: threadId,
    }),
  });

  const data = (await response.json()) as TravelResponse & { detail?: string };

  if (!response.ok || !data.success) {
    throw new Error(data.error || data.detail || "Travel planning failed.");
  }

  return data;
}

export async function fetchTrips(): Promise<TripSummary[]> {
  const response = await fetch(`${apiBase()}/api/trips`, {
    method: "GET",
    headers: authHeaders(),
    cache: "no-store",
  });
  const data = (await response.json()) as { success?: boolean; trips?: TripSummary[]; detail?: string };
  if (!response.ok || !data.trips) {
    throw new Error(data.detail ?? "Could not load trips.");
  }
  return data.trips;
}

export async function fetchTrip(tripId: string): Promise<TripDetail> {
  const response = await fetch(`${apiBase()}/api/trips/${tripId}`, {
    method: "GET",
    headers: authHeaders(),
    cache: "no-store",
  });
  const data = (await response.json()) as { success?: boolean; trip?: TripDetail; detail?: string };
  if (!response.ok || !data.trip) {
    throw new Error(data.detail ?? "Trip not found.");
  }
  return data.trip;
}

export async function deleteTrip(tripId: string): Promise<void> {
  const response = await fetch(`${apiBase()}/api/trips/${tripId}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!response.ok) {
    const data = (await response.json()) as { detail?: string };
    throw new Error(data.detail ?? "Delete failed.");
  }
}

export type AboutData = {
  name: string;
  tagline: string;
  mission: string;
  founded_note: string;
  values: string[];
};

export async function fetchAbout(): Promise<AboutData> {
  const response = await fetch(`${apiBase()}/api/about`, { cache: "no-store" });
  const data = (await response.json()) as { success?: boolean; about?: AboutData };
  if (!response.ok || !data.about) {
    throw new Error("Could not load about information.");
  }
  return data.about;
}

export type ContactPayload = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export async function submitContact(payload: ContactPayload): Promise<{ message: string }> {
  const response = await fetch(`${apiBase()}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await response.json()) as { success?: boolean; message?: string; detail?: string };
  if (!response.ok || !data.success) {
    throw new Error(data.detail ?? data.message ?? "Contact failed.");
  }
  return { message: data.message ?? "Message sent." };
}

export async function fetchUsage(): Promise<UsageSummary> {
  const response = await fetch(`${apiBase()}/api/usage`, {
    method: "GET",
    headers: authHeaders(),
    cache: "no-store",
  });
  const data = (await response.json()) as { success?: boolean; usage?: UsageSummary; detail?: string };
  if (!response.ok || !data.usage) {
    throw new Error(data.detail ?? "Could not load usage.");
  }
  return data.usage;
}