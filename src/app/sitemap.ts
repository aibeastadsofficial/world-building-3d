import type { MetadataRoute } from "next";
import { readSnapshot } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const db = await readSnapshot();

  const staticRoutes = [
    "",
    "/about",
    "/services",
    "/portfolio",
    "/showreel",
    "/pricing",
    "/blog",
    "/start-project",
    "/contact",
    "/privacy-policy",
    "/terms",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const serviceRoutes = db.services
    .filter((s) => s.isPublished)
    .map((s) => ({
      url: `${baseUrl}/services/${s.slug}`,
      lastModified: new Date(s.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.85,
    }));

  const portfolioRoutes = db.portfolioItems
    .filter((p) => p.isPublished)
    .map((p) => ({
      url: `${baseUrl}/portfolio/${p.slug}`,
      lastModified: new Date(p.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.75,
    }));

  const blogRoutes = db.blogPosts
    .filter((b) => b.isPublished)
    .map((b) => ({
      url: `${baseUrl}/blog/${b.slug}`,
      lastModified: new Date(b.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

  return [...staticRoutes, ...serviceRoutes, ...portfolioRoutes, ...blogRoutes];
}
