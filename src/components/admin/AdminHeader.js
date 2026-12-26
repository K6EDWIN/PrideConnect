import Link from "next/link";
import { Avatar, KQLogo } from "@/components/KQBrand";
import { ViewModeToggle } from "@/components/ViewMode";

export const ADMIN_TABS = [
  ["telemetry", "Engagement", "Community Interactions & Engagement Funnel"],
  ["stakeholders", "Stakeholders", "Stakeholders"],
  ["reports", "Reports", "Community Reports & Moderation"],
  ["model", "Benchmarks", "Recommender Benchmark Suite"],
  ["recommender", "Simulation", "Live Recommender Simulation"],
  ["admins", "Admins", "Administrator Access & Invitations"],
  ["audit", "Audit log", "Member & Administrator Activity Log"],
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
  return <header className="pc-admin-header">
    <div className="pc-admin-toolbar">
      <div className="pc-admin-brand"><KQLogo compact light /><span>PrideConnect</span></div>
      <nav className="pc-admin-nav" aria-label="Admin workspace">
        {ADMIN_TABS.map(([key, label]) => <button key={key} type="button" aria-pressed={activeTab === key} onClick={() => onTab(key)}>{label}</button>)}
      </nav>
      <details className="pc-admin-account">
        <summary><Avatar name={session?.user?.name || session?.user?.email} role="ADMIN" size="sm" /><span>Admin</span></summary>
        <div className="pc-admin-account-menu">
          <Link href="/admin/profile">Admin profile</Link>
          <Link href="/recommendations">Member view</Link>
          <div><ViewModeToggle compact /></div>
          <button type="button" onClick={onLogout}>Log out</button>
        </div>
      </details>
    </div>
    <h1>{title}</h1>
    <AdminStats stats={stats} openReports={openReports} />
  </header>;
}
