"use client";

import { useEffect, useState } from "react";
import {
  StepArchitect,
  type SynthesisConfig,
} from "@/components/workspace/StepArchitect";
import { StepDiscovery } from "@/components/workspace/StepDiscovery";
import { StepExport } from "@/components/workspace/StepExport";
import { StepIntake } from "@/components/workspace/StepIntake";
import { StepperBar } from "@/components/workspace/StepperBar";
import {
  fetchPresets,
  resolveBrief,
  synthesizeProposal,
  verifyBrief,
} from "@/lib/api";
import {
  FALLBACK_PRESETS,
  SESSION_STORAGE_KEY,
  type WorkspaceSession,
} from "@/lib/workspaceUtils";
import type {
  ArchitectureProposal,
  PresetScenario,
  ProjectLens,
  VerifyResponse,
} from "@/types/brief";

const DEFAULT_CONFIG: SynthesisConfig = {
  project_name: "Client Platform v1",
  client_industry: "SaaS",
  preferred_cloud: "AWS",
  concurrency_tier: "Medium (1k - 10k DAU)",
  target_timeline_weeks: 8,
  compliance_tags: [],
};

export default function WorkspacePage() {
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);
  const [rawText, setRawText] = useState("");
  const [projectLens, setProjectLens] = useState<ProjectLens>("Auto");
  const [presets, setPresets] = useState<PresetScenario[]>(FALLBACK_PRESETS);
  const [analysis, setAnalysis] = useState<VerifyResponse | null>(null);
  const [proceedWithAssumptions, setProceedWithAssumptions] = useState(false);

  const [synthConfig, setSynthConfig] = useState<SynthesisConfig>(DEFAULT_CONFIG);
  const [proposal, setProposal] = useState<ArchitectureProposal | null>(null);

  const [isVerifying, setIsVerifying] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [synthError, setSynthError] = useState<string | null>(null);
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
        if (parsed.proposal) setProposal(parsed.proposal);
        if (typeof parsed.proceedWithAssumptions === "boolean") {
          setProceedWithAssumptions(parsed.proceedWithAssumptions);
        }
        if (
          parsed.activeStep &&
          (parsed.activeStep === 1 ||
            (parsed.activeStep === 2 && parsed.analysis) ||
            (parsed.activeStep === 3 && parsed.analysis) ||
            (parsed.activeStep === 4 && parsed.proposal))
        ) {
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
      proposal,
    };
    try {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // ignore quota errors
    }
  }, [
    hydrated,
    activeStep,
    rawText,
    projectLens,
    analysis,
    proceedWithAssumptions,
    proposal,
  ]);

  const handleVerify = async () => {
    setError(null);
    setIsVerifying(true);
    try {
      const res = await verifyBrief(rawText, projectLens);
      setAnalysis(res);
      setProposal(null);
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
      setError(
        err instanceof Error ? err.message : "Failed to apply inline resolution."
      );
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
      setError(
        err instanceof Error ? err.message : "Failed to merge client reply."
      );
    } finally {
      setIsResolving(false);
    }
  };

  const handleSynthesize = async () => {
    if (!analysis) return;
    setSynthError(null);
    setIsSynthesizing(true);
    try {
      const res = await synthesizeProposal({
        project_name: synthConfig.project_name.trim(),
        client_industry: synthConfig.client_industry,
        vision_description: analysis.raw_text.slice(0, 12000),
        project_lens: projectLens,
        verified_analysis: analysis,
        proceed_with_assumptions: proceedWithAssumptions,
        concurrency_tier: synthConfig.concurrency_tier,
        preferred_cloud: synthConfig.preferred_cloud,
        target_timeline_weeks: synthConfig.target_timeline_weeks,
        compliance_tags: synthConfig.compliance_tags,
      });
      setProposal(res);
    } catch (err) {
      setSynthError(
        err instanceof Error ? err.message : "Failed to synthesize architecture."
      );
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handleReset = () => {
    setActiveStep(1);
    setRawText("");
    setProjectLens("Auto");
    setAnalysis(null);
    setProposal(null);
    setSynthConfig(DEFAULT_CONFIG);
    setProceedWithAssumptions(false);
    setError(null);
    setSynthError(null);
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
        canAccessStep4={Boolean(proposal)}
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
        <StepArchitect
          config={synthConfig}
          proposal={proposal}
          isSynthesizing={isSynthesizing}
          error={synthError}
          onChangeConfig={setSynthConfig}
          onUpdateExecutiveSummary={(summary) =>
            setProposal((prev) =>
              prev ? { ...prev, executive_summary: summary } : prev
            )
          }
          onSynthesize={handleSynthesize}
          onContinueToExport={() => setActiveStep(4)}
        />
      )}

      {activeStep === 4 && proposal && (
        <StepExport
          proposal={proposal}
          onBackToArchitect={() => setActiveStep(3)}
        />
      )}
    </div>
  );
}
