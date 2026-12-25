import type {
  ArchitectureProposal,
  PresetScenario,
  ProjectLens,
  VerifyResponse,
} from "@/types/brief";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (typeof errBody?.detail === "string") {
        detail = errBody.detail;
      } else if (Array.isArray(errBody?.detail) && errBody.detail[0]?.msg) {
        detail = errBody.detail[0].msg;
      }
    } catch {
      // ignore JSON parse failure
    }
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export async function fetchPresets(): Promise<{
  presets: PresetScenario[];
  lenses: Record<string, string>;
}> {
  const res = await fetch(`${API_BASE_URL}/api/presets`);
  return handleResponse(res);
}

export async function transcribeAudio(file: File): Promise<{
  transcript: string;
  filename: string;
  size_bytes: number;
}> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_BASE_URL}/api/intake/transcribe`, {
    method: "POST",
    body: formData,
  });
  return handleResponse(res);
}

export async function verifyBrief(
  rawText: string,
  projectLens: ProjectLens
): Promise<VerifyResponse> {
  const res = await fetch(`${API_BASE_URL}/api/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      raw_text: rawText,
      project_lens: projectLens,
    }),
  });
  return handleResponse(res);
}

export async function resolveBrief(params: {
  previous_analysis: VerifyResponse;
  client_reply?: string;
  inline_resolutions?: Array<{ item_id: string; resolved_detail: string }>;
}): Promise<VerifyResponse> {
  const res = await fetch(`${API_BASE_URL}/api/resolve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  return handleResponse(res);
}

export async function synthesizeProposal(params: {
  project_name: string;
  client_industry: string;
  vision_description: string;
  project_lens: ProjectLens;
  verified_analysis: VerifyResponse;
  proceed_with_assumptions: boolean;
  concurrency_tier?: string;
  preferred_cloud?: string;
  target_timeline_weeks?: number;
  compliance_tags?: string[];
}): Promise<ArchitectureProposal> {
  const res = await fetch(`${API_BASE_URL}/api/synthesize`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  return handleResponse(res);
}

export async function exportSowMarkdown(
  proposal: ArchitectureProposal,
  viewMode: "client" | "internal"
): Promise<{ markdown: string; view_mode: string }> {
  const res = await fetch(`${API_BASE_URL}/api/export-sow`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ proposal, view_mode: viewMode }),
  });
  return handleResponse(res);
}
