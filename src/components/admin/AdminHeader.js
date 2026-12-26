import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Avatar, KQLogo } from "@/components/KQBrand";
import { Icon } from "@/components/KQIcons";
import Sparkline from "@/components/Sparkline";
import { ViewModeToggle } from "@/components/ViewMode";

export const ADMIN_TABS = [
  ["telemetry", "Engagement", "Community Interactions & Engagement Funnel", "dashboard", "operations"],
  ["stakeholders", "Stakeholders", "Stakeholders", "directory", "operations"],
  ["reports", "Reports", "Community Reports & Moderation", "requests", "operations"],
  ["model", "Benchmarks", "Recommender Benchmark Suite", "award", "intelligence"],
  ["recommender", "Simulation", "Live Recommender Simulation", "sparkles", "intelligence"],
  ["admins", "Admins", "Administrator Access & Invitations", "shield", "governance"],
  ["audit", "Audit log", "Member & Administrator Activity Log", "clock", "governance"],
];

const NAV_GROUPS = [
  { key: "operations", label: "Operations" },
  { key: "intelligence", label: "Intelligence" },
  { key: "governance", label: "Governance" },
];

const WORKSPACE_LINKS = [
  { href: "/recommendations", label: "Member Portal", dot: "#c8102e" },
  { href: "/admin/profile", label: "Admin Profile", dot: "#16a34a" },
  { href: "/notifications", label: "Notifications", dot: "#f59e0b" },
];

function roleSeries(stats) {
  const values = Object.values(stats?.usersByRole || {}).filter((v) => typeof v === "number");
  return values.length >= 2 ? values : [0, 1];
}

export function AdminStats({ stats, openReports }) {
  const total = stats?.totalUsers;
  const verified = stats?.verifiedUsers;
  const suspended = stats?.suspendedUsers;
  const verifiedShare = total ? Math.round((verified / total) * 100) : 0;
  const suspendedShare = total ? Math.round(((suspended || 0) / total) * 100) : 0;
  const baseRoles = roleSeries(stats);
  const requestSeries = [
    stats?.connectionRequestsByStatus?.PENDING || 0,
    stats?.mentorshipRequestsByStatus?.PENDING || 0,
    stats?.connectionRequestsByStatus?.ACCEPTED || 0,
    stats?.mentorshipRequestsByStatus?.ACCEPTED || 0,
    stats?.totalEvents || 0,
    stats?.totalOpportunities || 0,
  ];
  const engagementSeries = requestSeries.some((v) => v > 0) ? requestSeries : baseRoles;
  const pendingCount = typeof total === "number" && typeof verified === "number" ? Math.max(0, total - verified) : 0;
  const standingSeries = [pendingCount, Math.max(0, verified || 0), Math.max(0, suspended || 0), Math.max(1, total || 0)];
  const reportSeries = [
    Math.max(0, openReports || 0),
    stats?.totalFlightReconnects || 0,
    stats?.totalOpportunities || 0,
    stats?.totalEvents || 0,
  ];

  const tiles = [
    {
      label: "Total Stakeholders",
      value: total,
      trend: total ? `${verifiedShare}%` : null,
      sub: total ? "verified share" : "Live roster",
      tone: "up",
      color: "#c8102e",
      values: baseRoles,
    },
    {
      label: "Verified Standing",
      value: verified,
      trend: total ? `${verifiedShare}%` : null,
      sub: total ? "of roster" : "Awaiting profiles",
      tone: "up",
      color: "#16a34a",
      values: standingSeries,
    },
    {
      label: "Suspended Accounts",
      value: suspended,
      trend: total ? `${suspendedShare}%` : null,
      sub: suspended ? "needs review" : "all clear",
      tone: suspended ? "down" : "up",
      color: suspended ? "#e11d48" : "#0ea5e9",
      values: engagementSeries,
    },
    {
      label: "Open Reports",
      value: openReports,
      trend: typeof openReports === "number" ? (openReports > 0 ? "Queue" : "Clear") : null,
      sub: openReports ? "awaiting review" : "no pending items",
      tone: openReports ? "down" : "up",
      color: openReports ? "#f59e0b" : "#16a34a",
      values: reportSeries,
    },
  ];

  return (
    <div className="pc-admin-stats">
      {tiles.map((tile) => (
        <div className="pc-admin-stat" key={tile.label}>
          <div className="pc-admin-stat-copy">
            <span className="pc-admin-stat-label">{tile.label}</span>
            <div className="pc-admin-stat-row">
              <strong>{typeof tile.value === "number" ? tile.value.toLocaleString() : "—"}</strong>
              {tile.trend && (
                <small className={`pc-admin-trend ${tile.tone}`} title={tile.sub}>
                  <Icon name={tile.tone === "down" ? "trendDown" : "trendUp"} size={12} />
                  <span>{tile.trend}</span>
                </small>
              )}
            </div>
          </div>
          <Sparkline values={tile.values} color={tile.color} width={86} height={34} />
        </div>
      ))}
    </div>
  );
}

export default function AdminHeader({
  activeTab,
  onTab,
  session,
  onLogout,
  stats,
  openReports,
  admins = [],
}) {
  const [query, setQuery] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [workspacesOpen, setWorkspacesOpen] = useState(true);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
      const tag = event.target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || event.target?.isContentEditable) return;
      event.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleGroup = (key) => {
    setCollapsedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const tab = ADMIN_TABS.find(([key]) => key === activeTab);
  const title = tab?.[1] || "Workspace";
  const count =
    activeTab === "stakeholders"
      ? stats?.totalUsers
      : activeTab === "reports"
        ? openReports
        : activeTab === "admins" && admins.length
          ? admins.length
          : null;

  const trimmedQuery = query.trim().toLowerCase();
  const visibleTabs = ADMIN_TABS.filter(([, label, description]) =>
    `${label} ${description}`.toLowerCase().includes(trimmedQuery)
  );

  const badgeForTab = (key) => {
    if (key === "stakeholders" && typeof stats?.totalUsers === "number") return { value: stats.totalUsers, tone: "neutral" };
    if (key === "reports" && typeof openReports === "number" && openReports > 0) return { value: openReports, tone: "alert" };
    if (key === "admins" && admins.length > 0) return { value: admins.length, tone: "neutral" };
    return null;
  };

  const displayAdmins = admins.length > 0
    ? admins
    : session?.user
      ? [{ id: session.user.id || "self", email: session.user.email, profile: { fullName: session.user.name } }]
      : [];
  const visibleAvatars = displayAdmins.slice(0, 3);
  const extraAdmins = Math.max(0, displayAdmins.length - visibleAvatars.length);

  return (
    <>
      <aside className="pc-admin-sidebar">
        <div className="pc-admin-brand">
          <KQLogo compact />
          <span className="pc-admin-brand-copy">
            <b>PrideConnect</b>
            <small>Enterprise Ops</small>
          </span>
          <Link href="/recommendations" className="pc-admin-brand-switch" title="Open Member Portal" aria-label="Open Member Portal">
            <Icon name="chevronsUpDown" size={14} />
          </Link>
        </div>

        <form className="pc-admin-side-search" onSubmit={(event) => event.preventDefault()}>
          <Icon name="search" size={14} />
          <input
            ref={searchInputRef}
            aria-label="Filter workspace sections"
            placeholder="Search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query ? (
            <button type="button" className="pc-admin-kbd-clear" aria-label="Clear section filter" onClick={() => setQuery("")}>
              <Icon name="close" size={12} />
            </button>
          ) : (
            <kbd className="pc-admin-kbd" aria-hidden="true">/</kbd>
          )}
        </form>

        <div className="pc-admin-side-scroll">
          {NAV_GROUPS.map((group) => {
            const groupTabs = visibleTabs.filter((item) => item[4] === group.key);
            if (!groupTabs.length) return null;
            const isOpen = trimmedQuery ? true : !collapsedGroups[group.key];
            return (
              <div className="pc-admin-nav-group" key={group.key}>
                <button
                  type="button"
                  className="pc-admin-side-label"
                  aria-expanded={isOpen}
                  onClick={() => toggleGroup(group.key)}
                >
                  <Icon name="chevronDown" size={12} className={`pc-admin-group-chevron ${isOpen ? "open" : ""}`} />
                  <span>{group.label}</span>
                </button>
                {isOpen && (
                  <nav className="pc-admin-nav" aria-label={`${group.label} navigation`}>
                    {groupTabs.map(([key, label, , icon]) => {
                      const badge = badgeForTab(key);
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={activeTab === key}
                          onClick={() => onTab(key)}
                        >
                          <Icon name={icon} size={16} />
                          <span className="pc-admin-nav-text">{label}</span>
                          {badge && (
                            <span className={`pc-admin-nav-badge ${badge.tone}`}>
                              {badge.value > 999 ? "999+" : badge.value}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </nav>
                )}
              </div>
            );
          })}

          {!visibleTabs.length && <p className="pc-admin-side-empty">No sections match that search.</p>}

          {!trimmedQuery && (
            <div className="pc-admin-nav-group pc-admin-workspaces">
              <div className="pc-admin-workspaces-head">
                <button
                  type="button"
                  className="pc-admin-side-label"
                  aria-expanded={workspacesOpen}
                  onClick={() => setWorkspacesOpen((open) => !open)}
                >
                  <Icon name="chevronDown" size={12} className={`pc-admin-group-chevron ${workspacesOpen ? "open" : ""}`} />
                  <span>Quick Access</span>
                </button>
              </div>
              {workspacesOpen && (
                <div className="pc-admin-workspace-links">
                  {WORKSPACE_LINKS.map((item) => (
                    <Link key={item.href} href={item.href} className="pc-admin-workspace-link">
                      <span className="pc-admin-workspace-dot" style={{ backgroundColor: item.dot }} aria-hidden="true" />
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <details className="pc-admin-account">
          <summary>
            <div className="pc-admin-account-avatar">
              <Avatar name={session?.user?.name || session?.user?.email} userId={session?.user?.id} src={session?.user?.image} role="ADMIN" size="sm" />
              <span className="pc-admin-online-dot" aria-hidden="true" />
            </div>
            <span className="pc-admin-account-copy">
              <b>{session?.user?.name || "Admin"}</b>
              <small>{session?.user?.email || "Administrator"}</small>
            </span>
            <Icon name="more" size={16} className="pc-admin-account-more" />
          </summary>
          <div className="pc-admin-account-menu">
            <Link href="/admin/profile"><Icon name="profile" size={14} /><span>Admin profile</span></Link>
            <Link href="/recommendations"><Icon name="sparkles" size={14} /><span>Member view</span></Link>
            <div className="pc-admin-account-mode"><span>Theme</span><ViewModeToggle compact /></div>
            <button type="button" className="pc-admin-account-logout" onClick={onLogout}>
              <Icon name="logout" size={14} /><span>Log out</span>
            </button>
          </div>
        </details>
      </aside>

      <header className="pc-admin-header">
        <div className="pc-admin-titlebar">
          <h1>
            {title}
            {typeof count === "number" && <span className="pc-admin-title-count">{count.toLocaleString()}</span>}
          </h1>

          <div className="pc-admin-title-actions">
            <div className="pc-admin-mode-switch">
              <ViewModeToggle compact />
            </div>
            <button
              type="button"
              className="pc-admin-icon"
              aria-label="View recommender benchmarks"
              title="Model benchmarks"
              onClick={() => onTab("model")}
            >
              <Icon name="info" size={16} />
            </button>
            <Link href="/admin/profile" className="pc-admin-icon" aria-label="Admin profile settings" title="Admin profile settings">
              <Icon name="settings" size={16} />
            </Link>
            <Link href="/notifications" className="pc-admin-icon pc-admin-bell" aria-label="Notifications" title="Notifications">
              <Icon name="bell" size={16} />
              {typeof openReports === "number" && openReports > 0 && <span className="pc-admin-bell-dot" aria-hidden="true" />}
            </Link>

            {displayAdmins.length > 0 && (
              <button
                type="button"
                className="pc-admin-avatar-stack"
                onClick={() => onTab("admins")}
                title={`Manage ${displayAdmins.length} active administrator${displayAdmins.length === 1 ? "" : "s"}`}
                aria-label={`Manage ${displayAdmins.length} active administrators`}
              >
                {visibleAvatars.map((admin) => (
                  <Avatar
                    key={admin.id}
                    name={admin.profile?.fullName || admin.email}
                    userId={admin.id}
                    role="ADMIN"
                    size="sm"
                  />
                ))}
                {extraAdmins > 0 && <span className="pc-admin-avatar-extra">+{extraAdmins}</span>}
              </button>
            )}

            <button type="button" className="pc-admin-share" onClick={() => onTab("admins")}>
              <Icon name="share" size={14} />
              <span>Share Access</span>
            </button>
          </div>
        </div>
        <AdminStats stats={stats} openReports={openReports} />
      </header>
    </>
  );
}
