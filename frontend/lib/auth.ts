const TOKEN_KEY = "tripmate_access_token";
const USER_KEY = "tripmate_user";
export const USER_THREAD_KEY = "travel_thread_id";
export const GUEST_THREAD_KEY = "travel_guest_thread_id";
export const GUEST_MESSAGES_KEY = "travel_guest_messages";

export type StoredUser = {
  id: string;
  name: string;
  email: string;
  default_origin_iata: string;
  created_at: string;
};

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): StoredUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
}

export function setSession(accessToken: string, user: StoredUser): void {
  localStorage.setItem(TOKEN_KEY, accessToken);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(USER_THREAD_KEY);
  localStorage.removeItem(GUEST_THREAD_KEY);
  localStorage.removeItem(GUEST_MESSAGES_KEY);
}

export function isLoggedIn(): boolean {
  return Boolean(getAccessToken());
}