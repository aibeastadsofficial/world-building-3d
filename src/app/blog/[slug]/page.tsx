import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { readSnapshot } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = await readSnapshot();
  const post = db.blogPosts.find((b) => b.slug === slug);
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await readSnapshot();
  const post = db.blogPosts.find((b) => b.slug === slug && b.isPublished);
  if (!post) notFound();

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    author: { "@type": "Organization", name: post.authorName },
    datePublished: post.publishedAt,
  };

  return (
    <article className="pt-28 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <div className="mx-auto max-w-3xl px-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[var(--wb-text-secondary)] hover:text-[#00D9FF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Insights
        </Link>

        <div className="mt-6 flex items-center gap-4 text-xs font-mono text-[#00D9FF]">
          <span>{post.category}</span>
          <span className="inline-flex items-center gap-1 text-[var(--wb-text-secondary)]">
            <Clock className="h-3.5 w-3.5" /> {post.readTimeMinutes} min read
          </span>
        </div>

        <h1 className="font-heading mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-[var(--wb-text-primary)]">
          {post.title}
        </h1>
        <p className="mt-3 text-sm text-[var(--wb-text-secondary)]">
          By {post.authorName} • Published {new Date(post.publishedAt).toLocaleDateString()}
        </p>

        <div className="mt-8 rounded-3xl wb-card p-8 sm:p-10 space-y-5 text-base leading-relaxed text-[var(--wb-text-primary)] whitespace-pre-line">
          {post.content}
        </div>
      </div>
    </article>
  );
}
