"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import AdminHeader from "@/components/admin/AdminHeader";

export default function AdminRouteShell({ title, activeTab = "stakeholders", children }) {
  const router = useRouter();
  const { data: session } = useSession();
  const [stats, setStats] = useState(null);
  const [openReports, setOpenReports] = useState(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetch("/api/admin/stats", { cache: "no-store" }).then((response) => response.ok ? response.json() : null),
      fetch("/api/admin/reports?status=OPEN&page=1&pageSize=1", { cache: "no-store" }).then((response) => response.ok ? response.json() : null),
    ]).then(([nextStats, reports]) => {
      if (!mounted) return;
      if (nextStats) setStats(nextStats);
      if (typeof reports?.total === "number") setOpenReports(reports.total);
    }).catch(() => {});
    return () => { mounted = false; };
  }, []);

  const selectStat = (target) => {
    if (target === "reports") router.push("/admin?tab=reports");
    else router.push(`/admin?tab=stakeholders&status=${target}`);
  };

  return (
    <div className="pc-admin-workspace">
      <AdminHeader
        activeTab={activeTab}
        onTab={(tab) => router.push(`/admin?tab=${tab}`)}
        session={session}
        onLogout={() => signOut({ callbackUrl: "/login" })}
        stats={stats}
        openReports={openReports}
        showStats={false}
        onStatSelect={selectStat}
      />
      <main className="pc-admin-main pc-admin-route-main" aria-label={`${title} workspace`}>
        <div className="pc-admin-route-heading"><h2>{title}</h2></div>
        {children}
      </main>
    </div>
  );
}
