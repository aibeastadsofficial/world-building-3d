import { redirect } from "next/navigation";
import { getServerAdminSession } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getServerAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="pt-28 pb-24">
      <AdminDashboardClient initialSession={session} />
    </div>
  );
}
