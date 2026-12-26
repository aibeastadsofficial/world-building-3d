import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { readSnapshot } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const snapshot = await readSnapshot();
  const service = snapshot.services.find((s) => s.slug === slug);
  if (!service) notFound();

  const otherServices = snapshot.services.filter((s) => s.slug !== slug).slice(0, 3);

  return (
    <div className="pt-28 pb-24 max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12">
      <Link
        href="/services"
        className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#777067] hover:text-[#30241C]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        All Interior Design Services
      </Link>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-6 space-y-6">
          <p className="editorial-kicker">Interior Design Discipline</p>
          <h1 className="font-editorial text-4xl sm:text-6xl font-light text-[#30241C]">
            {service.title}
          </h1>
          <p className="text-lg font-editorial italic text-[#795238]">
            {service.tagline}
          </p>
          <p className="text-base leading-relaxed text-[#222222]/85">
            {service.description}
          </p>

          <div className="p-6 rounded-2xl bg-[#F7F1E7] border border-[#A79A88]/35 space-y-3">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#777067]">
              Scope &amp; Deliverables
            </p>
            <ul className="space-y-2.5 text-sm text-[#30241C]">
              {service.deliverables.map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#62634B] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="pt-3 border-t border-[#A79A88]/30 text-xs text-[#777067]">
              <strong className="text-[#30241C]">Ideal for:</strong> {service.idealFor}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/contact#booking"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#30241C] text-[#F7F1E7] text-xs tracking-[0.16em] uppercase hover:bg-[#795238] transition"
            >
              Book Consultation for This Service
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link
              href="/collections"
              className="inline-flex items-center px-6 py-3 rounded-full border border-[#30241C]/40 text-[#30241C] text-xs tracking-[0.16em] uppercase"
            >
              Browse Furniture Pieces
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <img
            src={service.heroImageUrl}
            alt={service.title}
            className="w-full rounded-3xl border border-[#A79A88]/35 bg-[#F7F1E7] shadow-lg"
          />
        </div>
      </div>

      <div className="mt-20 pt-12 border-t border-[#A79A88]/35">
        <p className="editorial-kicker">Related Disciplines</p>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {otherServices.map((rel) => (
            <Link
              key={rel.id}
              href={`/services/${rel.slug}`}
              className="p-6 rounded-2xl bg-[#F7F1E7] border border-[#A79A88]/35 hover:border-[#795238] transition"
            >
              <h2 className="font-editorial text-2xl text-[#30241C]">{rel.title}</h2>
              <p className="mt-2 text-xs text-[#777067]">{rel.tagline}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
