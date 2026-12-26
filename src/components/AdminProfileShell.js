"use client";

import AdminRouteShell from "@/components/admin/AdminRouteShell";

export default function AdminProfileShell({ children }) {
  return <AdminRouteShell title="Administrator profile" activeTab="admins">{children}</AdminRouteShell>;
}
