import Link from "next/link";
import Image from "next/image";

export function SiteFooter({ signedIn, portalHref }) {
  const joinHref = signedIn ? portalHref : "/register";
  return (
    <footer className="site-footer" id="join">
      <div className="join-block">
        <Image src="/images/imported/image_4.svg" alt="" width={58} height={58} className="join-logo" unoptimized />
        <p className="label-badge"><span className="label-dot" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m22 2-8 20-3-9-9-3 20-8Z" /></svg></span>Join the network</p>
        <h2 className="join-title">A stronger network starts with a <span className="join-title-accent">conversation.</span></h2>
        <p className="join-copy">Discover mentors, professional peers, events, and opportunities with PrideConnect, across routes, roles and years.</p>
        <div className="join-actions">
          <Link className="pill-btn btn-primary join-cta" href={joinHref}>{signedIn ? "Open your workspace" : "Join PrideConnect"}<span aria-hidden="true">→</span></Link>
        </div>
        <p className="join-note">For current staff, alumni, frequent flyers and partners.</p>
      </div>

      <div className="footer-grid">
        <div className="footer-brand-col">
          <a className="footer-brand-link" href="#top" aria-label="KQ PrideConnect home">
            <Image className="footer-brand-mark" alt="" src="/images/imported/image_1.svg" width={30} height={30} unoptimized />
            <span className="footer-brand-text"><span className="footer-brand-name">KQ PrideConnect</span><span className="footer-brand-sub">Kenya Airways Ecosystem</span></span>
          </a>
          <p className="footer-desc">A professional community for the people who make every journey possible.</p>
        </div>
        <nav className="footer-col" aria-label="Explore">
          <p className="footer-heading">Explore</p>
          <ul className="footer-list">
            <li><a className="footer-link" href="#community">The community</a></li>
            <li><a className="footer-link" href="#connections">Connections</a></li>
            <li><Link className="footer-link" href="/directory">Member directory</Link></li>
            <li><Link className="footer-link" href="/flight-reconnect">Flight reconnect</Link></li>
          </ul>
        </nav>
        <nav className="footer-col" aria-label="Members">
          <p className="footer-heading">Members</p>
          <ul className="footer-list">
            <li><Link className="footer-link" href={joinHref}>{signedIn ? "Open your workspace" : "Join the network"}</Link></li>
            <li><Link className="footer-link" href="/recommendations">Find your people</Link></li>
            <li><Link className="footer-link" href="/login">Sign in</Link></li>
          </ul>
        </nav>
      </div>

      <div className="footer-bottom">
        <span className="footer-bottom-line"><span className="footer-bottom-dot" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m22 2-8 20-3-9-9-3 20-8Z" /></svg></span>Kenya Airways. People connected by the journey</span>
        <span>Staff · Alumni · Frequent flyers · Partners</span>
      </div>
    </footer>
  );
}
