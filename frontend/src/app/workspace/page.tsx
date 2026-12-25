import { ArrowLeft, Wrench } from "lucide-react";
import { IndustrialButton } from "@/components/ui/IndustrialButton";
import { SlideIn } from "@/components/ui/MotionPrimitives";

const STEPPER_ITEMS = [
  "1. Client Intake",
  "2. Verify & Clarify",
  "3. Architect & Cost",
  "4. Export SOW",
];

export default function WorkspacePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 grid grid-cols-2 gap-2 rounded-lg border border-[#E2E8F0] bg-white p-2 sm:grid-cols-4">
        {STEPPER_ITEMS.map((label, idx) => (
          <div
            key={label}
            className={`rounded-md px-3 py-2 font-mono text-xs font-medium ${
              idx === 0
                ? "border border-[#2563EB]/30 bg-[#2563EB]/5 text-[#2563EB]"
                : "text-[#64748B]"
            }`}
          >
            {label}
          </div>
        ))}
      </div>

      <SlideIn direction="up">
        <div className="rounded-lg border border-[#CBD5E1] bg-white p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]">
              <Wrench className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-lg font-semibold text-[#0F172A]">
                Workspace — Milestone 2 Next
              </h1>
              <p className="font-mono text-xs text-[#64748B]">
                Connected to FastAPI backend endpoints (/api/verify, /api/resolve, /api/synthesize)
              </p>
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#475569]">
            Milestone 1 (Global Navbar, Footer, Homepage, About Page, and
            industrial Motion primitives) is complete. Once you review and
            approve Milestone 1, we will build the interactive Step 1 Intake &amp;
            Step 2 Split-Pane Discovery Gate right here.
          </p>

          <div className="mt-6">
            <IndustrialButton href="/" variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Overview</span>
            </IndustrialButton>
          </div>
        </div>
      </SlideIn>
    </div>
  );
}
