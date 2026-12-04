"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearSession, getStoredUser } from "@/lib/auth";

type AppNavProps = {
  userName?: string | null;
};

export default function AppNav({ userName }: AppNavProps) {
  const router = useRouter();
  const pathname = usePathname();
  const name = userName ?? getStoredUser()?.name ?? "User";

  const logout = () => {
    clearSession();
    router.push("/login");
  };

  const linkClass = (href: string) =>
    `app-nav-link${pathname === href || pathname.startsWith(`${href}/`) ? " app-nav-link--active" : ""}`;

  return (
    <div className="app-topbar">
      <div className="app-topbar-inner app-topbar-inner--full">
        <nav className="app-nav">
          <Link className={linkClass("/dashboard")} href="/dashboard">
            Dashboard
          </Link>
          <Link className={linkClass("/planner")} href="/planner">
            Planner
          </Link>
          <Link className={linkClass("/settings")} href="/settings">
            Settings
          </Link>
        </nav>
        <div className="app-topbar-actions">
          <span className="app-topbar-user">Hi, {name}</span>
          <button type="button" className="copy-btn" onClick={logout}>
            Log out
          </button>
        </div>
      </div>
    </div>
  );
}