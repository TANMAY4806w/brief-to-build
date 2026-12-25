"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { IndustrialButton } from "@/components/ui/IndustrialButton";

const NAV_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/about", label: "Architecture" },
  { href: "/workspace", label: "Workspace" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-[#F8FAFC]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#0F172A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#0F172A] bg-[#0F172A] text-white shadow-xs">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-sm font-semibold tracking-tight">
              BriefToBuild
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
              Scope &amp; SOW Engine
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-[#0F172A]"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3.5 -bottom-[17px] h-0.5 bg-[#2563EB]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <span className="hidden items-center gap-1.5 rounded border border-[#E2E8F0] bg-white px-2.5 py-1 font-mono text-[11px] text-[#475569] lg:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
            v1.0 Ready
          </span>
          <IndustrialButton href="/workspace" variant="primary" size="sm">
            <span>Open Workspace</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </IndustrialButton>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-primary-nav"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#CBD5E1] bg-white text-[#0F172A] md:hidden"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Menu className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile Primary"
          className="border-t border-[#E2E8F0] bg-white px-4 py-3 md:hidden"
        >
          <ul className="space-y-1">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium ${
                      isActive
                        ? "border-l-2 border-[#2563EB] bg-[#F1F5F9] text-[#0F172A]"
                        : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="font-mono text-[10px] uppercase text-[#2563EB]">
                        Current
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 border-t border-[#E2E8F0] pt-3">
            <IndustrialButton
              href="/workspace"
              variant="primary"
              size="md"
              className="w-full"
            >
              <span>Open Workspace</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </IndustrialButton>
          </div>
        </nav>
      )}
    </header>
  );
}
