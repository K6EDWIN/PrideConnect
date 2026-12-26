import Link from "next/link";
import { Avatar, KQLogo } from "@/components/KQBrand";
import { Icon } from "@/components/KQIcons";
import { ViewModeToggle } from "@/components/ViewMode";

export const ADMIN_TABS = [
  ["telemetry", "Engagement", "Community Interactions & Engagement Funnel", "dashboard"],
  ["stakeholders", "Stakeholders", "Stakeholders", "directory"],
  ["reports", "Reports", "Community Reports & Moderation", "requests"],
  ["model", "Benchmarks", "Recommender Benchmark Suite", "dashboard"],
  ["recommender", "Simulation", "Live Recommender Simulation", "sparkles"],
  ["admins", "Admins", "Administrator Access & Invitations", "shield"],
  ["audit", "Audit log", "Member & Administrator Activity Log", "clock"],
];

export function AdminStats({ stats, openReports }) {
  const tiles = [
    ["Stakeholders", stats?.totalUsers],
    ["Verified", stats?.verifiedUsers],
    ["Suspended", stats?.suspendedUsers],
    ["Open reports", openReports],
  ];
  return <div className="pc-admin-stats">
    {tiles.map(([label, value]) => <div className="pc-admin-stat" key={label}>
      <span>{label}</span>
      <strong>{typeof value === "number" ? value.toLocaleString() : "—"}</strong>
    </div>)}
  </div>;
}

export default function AdminHeader({ activeTab, onTab, session, onLogout, stats, openReports }) {
  const title = ADMIN_TABS.find(([key]) => key === activeTab)?.[2];
  return <>
    <aside className="pc-admin-sidebar">
      <div className="pc-admin-brand"><KQLogo compact /><span><b>PrideConnect</b><small>Admin workspace</small></span></div>
      <div className="pc-admin-side-label">Workspace</div>
      <nav className="pc-admin-nav" aria-label="Admin workspace">
        {ADMIN_TABS.map(([key, label, , icon]) => <button key={key} type="button" aria-pressed={activeTab === key} onClick={() => onTab(key)}>
          <Icon name={icon} size={17} /><span>{label}</span>
        </button>)}
      </nav>
      <details className="pc-admin-account">
        <summary><Avatar name={session?.user?.name || session?.user?.email} role="ADMIN" size="sm" />
          <span><b>{session?.user?.name || "Admin"}</b><small>Administrator</small></span><Icon name="chevron" size={14} />
        </summary>
        <div className="pc-admin-account-menu">
          <Link href="/admin/profile">Admin profile</Link>
          <Link href="/recommendations">Member view</Link>
          <div><ViewModeToggle compact /></div>
          <button type="button" onClick={onLogout}>Log out</button>
        </div>
      </details>
    </aside>
    <header className="pc-admin-header">
      <h1>{title}</h1>
      <AdminStats stats={stats} openReports={openReports} />
    </header>
  </>;
}
