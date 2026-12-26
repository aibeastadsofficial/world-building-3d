import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { readSnapshot } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export default async function ServicesIndexPage() {
  const snapshot = await readSnapshot();

  return (
    <div className="pt-28 pb-24 max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-12">
      <div className="max-w-3xl">
        <p className="editorial-kicker">Interior Design Services</p>
        <h1 className="mt-3 font-editorial text-5xl sm:text-6xl font-light text-[#30241C]">
          Spaces Designed Around You
        </h1>
        <p className="mt-4 text-base text-[#777067] leading-relaxed">
          From residential living rooms and bespoke modular kitchens to turnkey architectural execution and executive offices.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
        {snapshot.services.map((srv, idx) => (
          <Link
            key={srv.id}
            href={`/services/${srv.slug}`}
            className="group bg-[#F7F1E7] rounded-2xl border border-[#A79A88]/35 overflow-hidden grid grid-cols-1 sm:grid-cols-12 hover:border-[#795238]/60 transition shadow-sm"
          >
            <div className="sm:col-span-5 bg-[#E8DFD1] overflow-hidden">
              <img
                src={srv.heroImageUrl}
                alt={srv.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="sm:col-span-7 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[11px] tracking-[0.22em] uppercase text-[#777067]">
                  Service {String(idx + 1).padStart(2, "0")}
                </span>
                <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl text-[#30241C]">
                  {srv.title}
                </h2>
                <p className="mt-2.5 text-sm text-[#777067] leading-relaxed">
                  {srv.description}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs tracking-[0.16em] uppercase text-[#795238]">
                View Service Details
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
