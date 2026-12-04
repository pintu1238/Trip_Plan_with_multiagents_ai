"use client";

import { useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import AppNav from "@/components/AppNav";
import { fetchMe } from "@/lib/api";
import { clearSession, getAccessToken, getStoredUser, setSession } from "@/lib/auth";

type AuthGateProps = {
  children: ReactNode;
};

export default function AuthGate({ children }: AuthGateProps) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const verify = async () => {
      const token = getAccessToken();
      if (!token) {
        router.replace("/login");
        return;
      }

      const cached = getStoredUser();
      if (cached && !cancelled) {
        setUserName(cached.name);
        setReady(true);
      }

      try {
        const user = await fetchMe();
        if (cancelled) return;
        setSession(token, user);
        setUserName(user.name);
        setReady(true);
      } catch {
        if (cancelled) return;
        clearSession();
        router.replace("/login");
      }
    };

    void verify();
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!ready) {
    return (
      <main className="app-container auth-page">
        <p className="auth-subtitle">Checking your session…</p>
      </main>
    );
  }

  return (
    <>
      <AppNav userName={userName} />
      {children}
    </>
  );
}