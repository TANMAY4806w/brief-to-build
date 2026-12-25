import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#E2E8F0] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0F172A] text-white">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-[#0F172A]">
                BriefToBuild
              </span>
            </div>
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-[#475569]">
              Zero-assumption client discovery, quote-locked scope verification,
              cloud architecture synthesis, and client-ready SOW export.
            </p>
          </div>

          <div>
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Product
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#475569]">
              <li>
                <Link href="/" className="hover:text-[#0F172A]">
                  Overview
                </Link>
              </li>
              <li>
                <Link href="/workspace" className="hover:text-[#0F172A]">
                  4-Step Workspace
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#0F172A]">
                  System Architecture
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Engineering Guarantees
            </h3>
            <ul className="mt-3 space-y-2 font-mono text-xs text-[#475569]">
              <li>• Exact [start, end] substring quote-locking</li>
              <li>• 6-dimension Scope Readiness Score</li>
              <li>• Multi-provider LLM + offline fallback</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-[#E2E8F0] pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} BriefToBuild. Built for technical presales &amp; agencies.</span>
          <span className="font-mono">Next.js 15 · FastAPI · Pydantic v2</span>
        </div>
      </div>
    </footer>
  );
}
