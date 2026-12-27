import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 pt-24">
      <div className="max-w-lg text-center space-y-5 rounded-3xl wb-card p-10">
        <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#00D9FF]">
          ERROR 404 // COORDINATES UNMAPPED
        </p>
        <h1 className="font-creative wb-metallic-text text-6xl font-bold">404</h1>
        <p className="text-sm text-[var(--wb-text-secondary)]">
          This digital coordinate does not exist inside WORLD BUILDERS. Return to the flagship or explore our services.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#2563FF] px-6 py-2.5 text-xs font-semibold text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return Home
          </Link>
          <Link
            href="/portfolio"
            className="rounded-full border border-[var(--wb-border)] px-5 py-2.5 text-xs font-medium"
          >
            View Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
