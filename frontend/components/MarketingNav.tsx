"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import BrandLogo from "@/components/BrandLogo";
import { isLoggedIn } from "@/lib/auth";

function navLinkClass(pathname: string, href: string): string {
  const active = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  return `marketing-nav-link${active ? " marketing-nav-link--active" : ""}`;
}

export default function MarketingNav() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setLoggedIn(isLoggedIn());
  }, [pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <button
        type="button"
        className={`marketing-nav-backdrop${menuOpen ? " is-visible" : ""}`}
        aria-label="Close menu"
        tabIndex={menuOpen ? 0 : -1}
        onClick={closeMenu}
      />
      <header className={`marketing-header${scrolled ? " marketing-header--scrolled" : ""}`}>
        <div className="marketing-header-inner marketing-header-inner--pro">
          <div className="marketing-header-brand">
            <BrandLogo size={48} />
          </div>

          <button
            type="button"
            className="marketing-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="marketing-main-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="marketing-menu-toggle-bar" />
            <span className="marketing-menu-toggle-bar" />
            <span className="marketing-menu-toggle-bar" />
            <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
          </button>

          <div className={`marketing-header-panel${menuOpen ? " is-open" : ""}`}>
            <nav id="marketing-main-nav" className="marketing-nav marketing-nav--pro" aria-label="Main">
              <Link href="/" className={navLinkClass(pathname, "/")} onClick={closeMenu}>
                Home
              </Link>
              <Link href="/destinations" className={navLinkClass(pathname, "/destinations")} onClick={closeMenu}>
                Destinations
              </Link>
              <Link href="/about" className={navLinkClass(pathname, "/about")} onClick={closeMenu}>
                About Us
              </Link>
              <Link href="/contact" className={navLinkClass(pathname, "/contact")} onClick={closeMenu}>
                Contact Us
              </Link>
              <Link href="/planner" className={navLinkClass(pathname, "/planner")} onClick={closeMenu}>
                Try planner
              </Link>
              <Link href="/pricing" className={navLinkClass(pathname, "/pricing")} onClick={closeMenu}>
                Pricing
              </Link>
              {loggedIn ? (
                <>
                  <Link href="/dashboard" className={navLinkClass(pathname, "/dashboard")} onClick={closeMenu}>
                    Dashboard
                  </Link>
                  <Link href="/settings" className={navLinkClass(pathname, "/settings")} onClick={closeMenu}>
                    Settings
                  </Link>
                </>
              ) : null}
            </nav>

            <div className="marketing-header-auth">
              {loggedIn ? (
                <Link
                  className="marketing-auth-btn marketing-auth-btn--primary"
                  href="/dashboard"
                  onClick={closeMenu}
                >
                  My trips
                </Link>
              ) : (
                <>
                  <Link href="/login" className="marketing-auth-btn marketing-auth-btn--ghost" onClick={closeMenu}>
                    Log in
                  </Link>
                  <Link
                    href="/register"
                    className="marketing-auth-btn marketing-auth-btn--primary btn-shine"
                    onClick={closeMenu}
                  >
                    Sign up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}