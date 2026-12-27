import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { readSnapshot } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog and Digital Insights",
  description:
    "Engineering notes, 3D web architecture guides, e-commerce conversion strategies, and technical SEO perspectives from WORLD BUILDERS.",
};

export default async function BlogIndexPage() {
  const db = await readSnapshot();
  const posts = db.blogPosts.filter((p) => p.isPublished);

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-6">
        <p className="wb-kicker">BLOG & DIGITAL INSIGHTS</p>
        <h1 className="font-heading mt-3 max-w-4xl text-4xl sm:text-6xl font-bold tracking-tight text-[var(--wb-text-primary)]">
          Engineering, Design & Growth Perspectives.
        </h1>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group rounded-3xl wb-card p-7 flex flex-col justify-between transition hover:border-[#00D9FF]/50"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-[#00D9FF]">
                  <span>{post.category}</span>
                  <span className="inline-flex items-center gap-1 text-[var(--wb-text-secondary)]">
                    <Clock className="h-3 w-3" /> {post.readTimeMinutes}m
                  </span>
                </div>
                <h2 className="font-heading mt-4 text-xl font-bold text-[var(--wb-text-primary)] group-hover:text-[#00D9FF] transition">
                  {post.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--wb-text-secondary)]">
                  {post.excerpt}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[var(--wb-border)] flex items-center justify-between text-xs text-[var(--wb-text-secondary)]">
                <span>{post.authorName}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#00D9FF]">
                  Read <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
