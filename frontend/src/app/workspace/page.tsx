"use client";

import { ArrowLeft, Layers } from "lucide-react";
import { useEffect, useState } from "react";
import { IndustrialButton } from "@/components/ui/IndustrialButton";
import { StepDiscovery } from "@/components/workspace/StepDiscovery";
import { StepIntake } from "@/components/workspace/StepIntake";
import { StepperBar } from "@/components/workspace/StepperBar";
import { fetchPresets, resolveBrief, verifyBrief } from "@/lib/api";
import {
  FALLBACK_PRESETS,
  SESSION_STORAGE_KEY,
  type WorkspaceSession,
} from "@/lib/workspaceUtils";
import type { PresetScenario, ProjectLens, VerifyResponse } from "@/types/brief";

export default function WorkspacePage() {
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);
  const [rawText, setRawText] = useState("");
  const [projectLens, setProjectLens] = useState<ProjectLens>("Auto");
  const [presets, setPresets] = useState<PresetScenario[]>(FALLBACK_PRESETS);
  const [analysis, setAnalysis] = useState<VerifyResponse | null>(null);
  const [proceedWithAssumptions, setProceedWithAssumptions] = useState(false);

  const [isVerifying, setIsVerifying] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Restore session from localStorage and fetch presets from backend
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<WorkspaceSession>;
        if (parsed.rawText) setRawText(parsed.rawText);
        if (parsed.projectLens) setProjectLens(parsed.projectLens);
        if (parsed.analysis) setAnalysis(parsed.analysis);
        if (typeof parsed.proceedWithAssumptions === "boolean") {
          setProceedWithAssumptions(parsed.proceedWithAssumptions);
        }
        if (parsed.activeStep && (parsed.activeStep === 1 || (parsed.activeStep === 2 && parsed.analysis))) {
          setActiveStep(parsed.activeStep);
        }
      }
    } catch {
      // ignore corrupted localStorage
    } finally {
      setHydrated(true);
    }

    fetchPresets()
      .then((res) => {
        if (Array.isArray(res.presets) && res.presets.length > 0) {
          setPresets(res.presets);
        }
      })
      .catch(() => {
        // fallback presets remain active
      });
  }, []);

  // Persist session to localStorage
  useEffect(() => {
    if (!hydrated) return;
    const session: WorkspaceSession = {
      activeStep,
      rawText,
      projectLens,
      analysis,
      proceedWithAssumptions,
    };
    try {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // ignore quota errors
    }
  }, [hydrated, activeStep, rawText, projectLens, analysis, proceedWithAssumptions]);

  const handleVerify = async () => {
    setError(null);
    setIsVerifying(true);
    try {
      const res = await verifyBrief(rawText, projectLens);
      setAnalysis(res);
      setProceedWithAssumptions(false);
      setActiveStep(2);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to verify client request. Ensure FastAPI backend is running on port 8000."
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResolveInline = async (itemId: string, resolvedDetail: string) => {
    if (!analysis) return;
    setError(null);
    setIsResolving(true);
    try {
      const updated = await resolveBrief({
        previous_analysis: analysis,
        inline_resolutions: [{ item_id: itemId, resolved_detail: resolvedDetail }],
      });
      setAnalysis(updated);
      setRawText(updated.raw_text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to apply inline resolution.");
    } finally {
      setIsResolving(false);
    }
  };

  const handleResolveReply = async (replyText: string) => {
    if (!analysis) return;
    setError(null);
    setIsResolving(true);
    try {
      const updated = await resolveBrief({
        previous_analysis: analysis,
        client_reply: replyText,
      });
      setAnalysis(updated);
      setRawText(updated.raw_text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to merge client reply.");
    } finally {
      setIsResolving(false);
    }
  };

  const handleReset = () => {
    setActiveStep(1);
    setRawText("");
    setProjectLens("Auto");
    setAnalysis(null);
    setProceedWithAssumptions(false);
    setError(null);
    try {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const canAccessStep3 =
    Boolean(analysis) &&
    ((analysis?.readiness_score ?? 0) >= 75 || proceedWithAssumptions);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <StepperBar
        activeStep={activeStep}
        canAccessStep2={Boolean(analysis)}
        canAccessStep3={canAccessStep3}
        canAccessStep4={false}
        onSelectStep={setActiveStep}
        onReset={handleReset}
      />

      {activeStep === 1 && (
        <StepIntake
          rawText={rawText}
          projectLens={projectLens}
          presets={presets}
          isVerifying={isVerifying}
          error={error}
          onChangeText={setRawText}
          onChangeLens={setProjectLens}
          onVerify={() => void handleVerify()}
        />
      )}

      {activeStep === 2 && analysis && (
        <StepDiscovery
          analysis={analysis}
          proceedWithAssumptions={proceedWithAssumptions}
          isResolving={isResolving}
          onToggleProceed={setProceedWithAssumptions}
          onResolveInline={handleResolveInline}
          onResolveReply={handleResolveReply}
          onContinueToStep3={() => setActiveStep(3)}
        />
      )}

      {activeStep === 3 && analysis && (
        <div className="rounded-lg border border-[#CBD5E1] bg-white p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-lg font-semibold text-[#0F172A]">
                Step 3: Architecture, Sprints &amp; SOW Export — Phase 3 Next
              </h1>
              <p className="font-mono text-xs text-[#64748B]">
                Scope Gate cleared ({analysis.readiness_score}% readiness). Ready for Mermaid diagram, Scope Contract, cost tables &amp; Print/PDF export.
              </p>
            </div>
          </div>
          <div className="mt-6">
            <IndustrialButton
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setActiveStep(2)}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Discovery Gate</span>
            </IndustrialButton>
          </div>
        </div>
      )}
    </div>
  );
}
