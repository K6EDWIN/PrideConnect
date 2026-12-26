"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { KQLogo, Avatar } from "./KQBrand";
import { Icon } from "./KQIcons";
import { ViewModeToggle } from "./ViewMode";
import { profilePathForRole } from "@/lib/profile-navigation";
import { readApiResponse } from "@/lib/read-api-response";

export default function KQAppShell({ children }) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const isSmartMatchesPage = pathname === "/recommendations";
  const [unreadCount, setUnreadCount] = useState(0);
  const profileHref = profilePathForRole(session?.user?.role);

  useEffect(() => {
    if (!session?.user?.id) return undefined;
    let active = true;
    const refresh = () =>
      fetch("/api/notifications", { cache: "no-store" })
        .then((res) => (res.ok ? readApiResponse(res, "Could not refresh notifications") : null))
        .then((data) => {
          if (active && data) setUnreadCount(data.unreadCount || 0);
        })
        .catch(() => {});
    const onNotificationsPage = pathname === "/notifications";
    if (!onNotificationsPage) refresh();
    const interval = onNotificationsPage ? null : setInterval(refresh, 60000);
    window.addEventListener("notifications-updated", refresh);
    return () => {
      active = false;
      if (interval) clearInterval(interval);
      window.removeEventListener("notifications-updated", refresh);
    };
  }, [session?.user?.id, pathname]);

  const navSections = [
    {
      heading: "Matching & Discovery",
      items: [
        { href: "/recommendations", icon: "sparkles", label: "Smart Matches", badge: "AI" },
        { href: "/directory", icon: "directory", label: "Stakeholder Directory" },
        { href: "/requests", icon: "requests", label: "Mentorship & Requests" },
        { href: "/messages", icon: "message", label: "Messages" },
      ],
    },
    {
      heading: "Ecosystem & Hubs",
      items: [
        { href: "/flight-reconnect", icon: "flight", label: "Flight Reconnect", badge: "35k Ft" },
        { href: "/opportunities", icon: "opportunity", label: "Aviation Opportunities" },
        { href: "/events", icon: "events", label: "Pride Centre Events" },
      ],
    },
  ];

  if (session?.user?.role === "ADMIN") {
    navSections.push({
      heading: "Governance & Ops",
      items: [
        { href: "/admin", icon: "shield", label: "Ops Command / Admin", badge: "Secured" },
        { href: "/admin/frequent-flyers", icon: "flight", label: "Asante Member Reviews" },
      ],
    });
  }

  const allNavItems = navSections.flatMap((s) => s.items);
  const activeMobileHref = allNavItems.find((item) =>
    pathname === item.href || pathname.startsWith(`${item.href}/`)
  )?.href || "";

  const handleMobileNav = (e) => {
    const target = e.target.value;
    if (target === "LOGOUT") {
      signOut({ callbackUrl: "/login" });
      return;
    }
    router.push(target);
  };

  const pageTitles = [
    ["/admin/frequent-flyers", "Asante reviews"],
    ["/recommendations", "Matches"],
    ["/directory", "Directory"],
    ["/requests", "Requests"],
    ["/messages", "Messages"],
    ["/notifications", "Notifications"],
    ["/flight-reconnect", "Flight reconnect"],
    ["/opportunities", "Opportunities"],
    ["/events", "Events"],
    ["/admin/profile", "Profile"],
    ["/profile", "Profile"],
  ];
  const pageTitle = pageTitles.find(([href]) => pathname === href || pathname.startsWith(`${href}/`))?.[1] || "Workspace";
  const primaryAction = pathname.startsWith("/recommendations")
    ? { href: "/directory", label: "Browse directory" }
    : { href: "/recommendations", label: "View matches" };

  return (
    <div className={`shell ${isSmartMatchesPage ? "smart-matches-shell" : ""}`}>
      <a className="app-skip-link" href="#main-content">Skip to main content</a>
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <KQLogo />
          <span className="sidebar-version">v2.4</span>
        </div>

        <nav className="flex-1 overflow-y-auto">
          {navSections.map((section, idx) => (
            <div key={idx} className="mb-4">
              <div className="sidebar-nav-heading flex items-center justify-between">
                <span>{section.heading}</span>
              </div>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`sidebar-nav-item ${isActive ? "active" : ""}`}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <Icon name={item.icon} size={16} />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.badge && <span className="nav-badge">{item.badge}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="sidebar-airline-footer" aria-label="Kenya Airways, The Pride of Africa">
          <Image
            src="/KQ%20LOGO.svg"
            alt="Kenya Airways, The Pride of Africa"
            width={220}
            height={58}
            className="sidebar-airline-logo"
            unoptimized
          />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="shell-main">
        <header className="app-header">
          {/* Mobile view brand + switcher */}
          <div className="mobile-brand flex items-center gap-2">
            <KQLogo compact />
            <select
              aria-label="Navigate section"
              onChange={handleMobileNav}
              value={activeMobileHref}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs font-medium text-slate-700 outline-none max-w-[150px] sm:max-w-[200px]"
            >
              {!activeMobileHref && <option value="" disabled>Choose a section</option>}
              {navSections.map((section) => (
                <optgroup key={section.heading} label={section.heading}>
                  {section.items.map((item) => (
                    <option key={item.href} value={item.href}>{item.label}</option>
                  ))}
                </optgroup>
              ))}
              {session?.user && <option value="LOGOUT">➔ Log out</option>}
            </select>
            {session?.user && (
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/login" })}
                aria-label="Log out"
                className="p-1.5 text-slate-600 hover:text-[#c8102e] rounded-md transition hover:bg-slate-100"
                title="Log out"
              >
                <Icon name="logout" size={16} />
              </button>
            )}
          </div>

          <div className="shell-title">
            <h1>{pageTitle}</h1>
            {pageTitle === "Notifications" && unreadCount > 0 && <span>{unreadCount}</span>}
          </div>

          <div className="header-right flex items-center gap-2.5">
            <ViewModeToggle compact />
            <Link
              href="/directory"
              className="icon-btn"
              aria-label="Search stakeholder directory"
              title="Search Stakeholder Directory"
            >
              <Icon name="search" size={16} />
            </Link>
            <Link
              href="/notifications"
              className="icon-btn relative"
              aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
              title="Notifications"
            >
              <Icon name="bell" size={16} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 min-w-4 h-4 px-1 rounded-full bg-[#c8102e] text-white text-[9px] leading-4 text-center font-bold">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>

            {session?.user ? (
              <div className="flex items-center gap-2 pl-1 border-l border-slate-200">
                <details className="shell-profile-menu">
                  <summary title="Profile menu">
                    <Avatar
                      name={session.user.name || session.user.email}
                      src={session.user.image}
                      userId={session.user.id}
                      size="sm"
                      role={session.user.role}
                    />
                    <span className="hidden xl:inline text-xs font-semibold text-slate-800 truncate max-w-[120px]">
                      {session.user.name || session.user.email?.split("@")[0]}
                    </span>
                  </summary>
                  <div className="shell-profile-menu-panel">
                    <Link href={profileHref}>My profile</Link>
                    <button type="button" onClick={() => signOut({ callbackUrl: "/login" })}>Log out</button>
                  </div>
                </details>

                <Link href={primaryAction.href} className="shell-cta">
                  {primaryAction.label}
                </Link>
              </div>
            ) : (
              <Link href="/login" className="btn btn-primary btn-sm">
                Sign In
              </Link>
            )}
          </div>
        </header>

        <main id="main-content" className="flex-1">{children}</main>
      </div>
    </div>
  );
}
