import { NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { markNotificationsRead, readSnapshot } from "@/lib/db/store";

export async function GET() {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await readSnapshot();
  return NextResponse.json({
    session,
    users: db.users.map((u) => ({
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      role: u.role,
      title: u.title,
      isActive: u.isActive,
      createdAt: u.createdAt,
    })),
    rolesPermissions: db.rolesPermissions,
    clients: db.clients,
    leads: db.leads,
    enquiries: db.enquiries,
    services: db.services,
    servicePackages: db.servicePackages,
    portfolioItems: db.portfolioItems,
    projects: db.projects,
    projectMedia: db.projectMedia,
    showreelVideos: db.showreelVideos,
    testimonials: db.testimonials,
    uploadedDocuments: db.uploadedDocuments,
    blogPosts: db.blogPosts,
    invoices: db.invoices,
    payments: db.payments,
    supportTickets: db.supportTickets,
    notifications: db.notifications.filter((n) => n.audience === "admin"),
    websiteSettings: db.websiteSettings,
    auditLogs: db.auditLogs,
  });
}

export async function PATCH() {
  const session = await getServerAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await markNotificationsRead("admin");
  return NextResponse.json({ ok: true });
}
