import React from "react";
import { getServerAdminSession } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getServerAdminSession();
  return <AdminDashboardClient initiallyAuthenticated={Boolean(session)} />;
}
