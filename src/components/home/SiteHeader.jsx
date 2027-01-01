"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ViewModeToggle } from "@/components/ViewMode";

const navLinks = [
  ["#community", "The community"],
  ["#connections", "Connections"],
  ["#directory", "Member directory"],
  ["#reconnect", "Flight reconnect"],
];

function AccountActions({ signedIn, portalHref, mobile = false, onNavigate }) {
  return (
    <>
      {signedIn ? (
        <Link className={mobile ? "pill-btn btn-primary nav-cta-mobile" : "pill-btn btn-primary nav-cta"} href={portalHref} onClick={onNavigate}>
          {mobile ? "Open your workspace" : "Open workspace"}<span aria-hidden="true">→</span>
        </Link>
      ) : (
        <>
          <Link className={mobile ? "mobile-sign" : "sign-link"} href="/login" onClick={onNavigate}>Sign in</Link>
          <Link className={mobile ? "pill-btn btn-primary nav-cta-mobile" : "pill-btn btn-primary nav-cta"} href="/register" onClick={onNavigate}>
            Join the network<span aria-hidden="true">→</span>
          </Link>
        </>
      )}
    </>
  );
}

export function SiteHeader({ signedIn, portalHref }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateScrollState = () => setScrolled(window.scrollY > 36);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <div className="site-header-inner">
        <a className="brand-link" href="#top" aria-label="KQ PrideConnect home">
          <Image src="/images/imported/image_1.svg" alt="" width={38} height={38} className="brand-logo" unoptimized />
          <span className="brand-word">
            <span className="brand-name">KQ PrideConnect</span>
            <span className="brand-sub">Kenya Airways Ecosystem</span>
          </span>
        </a>

        <nav className="site-nav" aria-label="Primary">
          <ul className="nav-list">
            {navLinks.map(([href, label]) => <li key={href}><a className="nav-link" href={href}>{label}</a></li>)}
          </ul>
        </nav>

        <div className="nav-actions">
          <div className="nav-mode-toggle"><ViewModeToggle compact /></div>
          <AccountActions signedIn={signedIn} portalHref={portalHref} />
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" className="menu-icon-svg">
              {menuOpen ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      <div className={`mobile-menu${menuOpen ? " is-open" : ""}`} id="mobile-menu" aria-hidden={!menuOpen}>
        <nav aria-label="Mobile">
          <ul className="mobile-list">
            {navLinks.map(([href, label]) => (
              <li key={href}><a className="mobile-link" href={href} onClick={() => setMenuOpen(false)}>{label}<span className="mobile-link-arrow" aria-hidden="true">→</span></a></li>
            ))}
          </ul>
        </nav>
        <div className="mobile-actions">
          <AccountActions signedIn={signedIn} portalHref={portalHref} mobile onNavigate={() => setMenuOpen(false)} />
        </div>
        <div className="mobile-mode-row">
          <span className="mobile-mode-label">Display style</span>
          <ViewModeToggle compact />
        </div>
      </div>
    </header>
  );
}
