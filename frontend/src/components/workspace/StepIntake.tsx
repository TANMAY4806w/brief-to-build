"use client";

import {
  AlertCircle,
  ArrowRight,
  FileAudio,
  Loader2,
  Sparkles,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import { IndustrialButton } from "@/components/ui/IndustrialButton";
import { SlideIn } from "@/components/ui/MotionPrimitives";
import { transcribeAudio } from "@/lib/api";
import { DEFAULT_LENSES } from "@/lib/workspaceUtils";
import type { PresetScenario, ProjectLens } from "@/types/brief";

interface StepIntakeProps {
  rawText: string;
  projectLens: ProjectLens;
  presets: PresetScenario[];
  isVerifying: boolean;
  error: string | null;
  onChangeText: (val: string) => void;
  onChangeLens: (lens: ProjectLens) => void;
  onVerify: () => void;
}

const MIN_CHARS = 15;
const MAX_CHARS = 12000;

export function StepIntake({
  rawText,
  projectLens,
  presets,
  isVerifying,
  error,
  onChangeText,
  onChangeLens,
  onVerify,
}: StepIntakeProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [audioStatus, setAudioStatus] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  const trimmedLen = rawText.trim().length;
  const isValidLength = trimmedLen >= MIN_CHARS && trimmedLen <= MAX_CHARS;

  const handleAudioFile = async (file: File) => {
    setAudioError(null);
    setAudioStatus(null);
    setIsTranscribing(true);
    try {
      const res = await transcribeAudio(file);
      const nextText = rawText.trim()
        ? `${rawText.trim()}\n\n[Voice Transcript — ${res.filename}]\n${res.transcript}`
        : res.transcript;
      onChangeText(nextText);
      setAudioStatus(`Transcribed ${res.filename} (${Math.round(res.size_bytes / 1024)} KB)`);
    } catch (err) {
      setAudioError(
        err instanceof Error ? err.message : "Failed to transcribe audio file."
      );
    } finally {
      setIsTranscribing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <SlideIn direction="up" className="space-y-6">
      {/* Presets Strip */}
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Try-Me Client Scenarios
            </h2>
            <p className="text-xs text-[#64748B]">
              Load a realistic inquiry to test quote-locking and ambiguity detection.
            </p>
          </div>
          <span className="font-mono text-[11px] text-[#64748B]">
            4 built-in presets
          </span>
        </div>

        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                onChangeText(preset.raw_text);
                onChangeLens(preset.project_lens);
              }}
              className="group cursor-pointer rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-left transition-colors hover:border-[#2563EB] hover:bg-white"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0F172A] group-hover:text-[#2563EB]">
                  {preset.title}
                </span>
                <Sparkles
                  className="h-3 w-3 text-[#64748B] group-hover:text-[#2563EB]"
                  aria-hidden="true"
                />
              </div>
              <span className="mt-1 block font-mono text-[10px] text-[#64748B]">
                Lens: {preset.project_lens}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Intake Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-[#CBD5E1] bg-white p-5 lg:col-span-8">
          <div className="flex items-center justify-between">
            <label
              htmlFor="client-raw-text"
              className="text-sm font-semibold text-[#0F172A]"
            >
              Client Request, WhatsApp Thread, or Call Transcript
            </label>
            <span
              className={`font-mono text-xs tabular-nums ${
                trimmedLen > MAX_CHARS
                  ? "text-[#E11D48]"
                  : trimmedLen >= MIN_CHARS
                    ? "text-[#059669]"
                    : "text-[#64748B]"
              }`}
            >
              {trimmedLen.toLocaleString()} / {MAX_CHARS.toLocaleString()} chars
            </span>
          </div>

          <textarea
            id="client-raw-text"
            rows={10}
            value={rawText}
            onChange={(e) => onChangeText(e.target.value)}
            placeholder="Paste the client's raw message, email, or discovery notes here (minimum 15 characters)..."
            className="mt-3 w-full resize-y rounded-md border border-[#CBD5E1] bg-[#F8FAFC] p-3.5 font-sans text-sm leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />

          {error && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-md border border-[#E11D48]/30 bg-[#FFF1F2] px-3 py-2 text-xs text-[#BE123C]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
            <span className="font-mono text-[11px] text-[#64748B]">
              Client text is treated strictly as untrusted data; zero silent assumptions.
            </span>
            <IndustrialButton
              type="button"
              variant="primary"
              size="lg"
              disabled={!isValidLength || isVerifying}
              onClick={onVerify}
            >
              {isVerifying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Verifying Scope...</span>
                </>
              ) : (
                <>
                  <span>Verify Scope &amp; Run Gate</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </>
              )}
            </IndustrialButton>
          </div>
        </div>

        {/* Right Sidebar: Project Lens + Audio Intake */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-5">
            <label
              htmlFor="project-lens-select"
              className="block text-sm font-semibold text-[#0F172A]"
            >
              Project Type Lens
            </label>
            <select
              id="project-lens-select"
              value={projectLens}
              onChange={(e) => onChangeLens(e.target.value as ProjectLens)}
              className="mt-2.5 w-full rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            >
              {(Object.keys(DEFAULT_LENSES) as ProjectLens[]).map((lens) => (
                <option key={lens} value={lens}>
                  {lens}
                </option>
              ))}
            </select>
            <p className="mt-2.5 text-xs leading-relaxed text-[#475569]">
              {DEFAULT_LENSES[projectLens]}
            </p>
          </div>

          <div className="rounded-lg border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center gap-2">
              <FileAudio className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#0F172A]">
                Voice / Call Recording
              </h3>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              Upload `.mp3`, `.wav`, `.m4a`, or `.webm` (max 25 MB) to
              transcribe via AssemblyAI.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".mp3,.wav,.m4a,.webm"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleAudioFile(file);
              }}
            />

            <button
              type="button"
              disabled={isTranscribing}
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 flex w-full cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-5 text-center transition-colors hover:border-[#2563EB] hover:bg-white disabled:opacity-60"
            >
              {isTranscribing ? (
                <>
                  <Loader2
                    className="h-5 w-5 animate-spin text-[#2563EB]"
                    aria-hidden="true"
                  />
                  <span className="mt-2 text-xs font-medium text-[#0F172A]">
                    Transcribing audio...
                  </span>
                </>
              ) : (
                <>
                  <Upload
                    className="h-5 w-5 text-[#475569]"
                    aria-hidden="true"
                  />
                  <span className="mt-2 text-xs font-medium text-[#0F172A]">
                    Click to select audio file
                  </span>
                </>
              )}
            </button>

            {audioStatus && (
              <p className="mt-2 font-mono text-[11px] text-[#059669]">
                {audioStatus}
              </p>
            )}
            {audioError && (
              <p className="mt-2 text-xs text-[#BE123C]">{audioError}</p>
            )}
          </div>
        </div>
      </div>
    </SlideIn>
  );
}
