import type {
  ArchitectureProposal,
  ClientQuestion,
  PresetScenario,
  ProjectLens,
  ToneStyle,
  VerifyResponse,
} from "@/types/brief";

export const DEFAULT_LENSES: Record<ProjectLens, string> = {
  Auto: "Infer domain requirements automatically from the client request.",
  "Marketing Website":
    "Checks page count, CMS, copywriting/asset ownership, SEO, and contact forms.",
  "Web / SaaS App":
    "Checks authentication/RBAC, multi-tenancy, billing, hosting, and admin dashboard.",
  "Mobile App":
    "Checks iOS/Android targets, push notifications, offline sync, and app store accounts.",
  "E-Commerce":
    "Checks catalog size, cart/checkout, payment gateway, shipping/tax, and inventory.",
  "UI/UX Design":
    "Checks Figma screen count, design system, responsive breakpoints, and dev handoff.",
};

export const FALLBACK_PRESETS: PresetScenario[] = [
  {
    id: "vague-whatsapp",
    title: "Vague WhatsApp Request",
    project_lens: "Web / SaaS App",
    raw_text:
      "Hey, we need a modern, clean fitness app built ASAP. Something like Peloton but simple and user-friendly for our local gym members. Budget is around 50k. Let us know when you can start!",
  },
  {
    id: "discovery-transcript",
    title: "Discovery Call Transcript",
    project_lens: "Web / SaaS App",
    raw_text:
      "Client: We are launching MedBridge, a HIPAA-compliant patient triage portal on AWS. We need Next.js for the clinician web dashboard, FastAPI backend, PostgreSQL database, and AI document summarization for intake PDFs. Target launch is 10 weeks from kickoff. We will provide our brand logo and clinical PDF templates, and we need role-based access for doctors and nurses. Acceptance criteria is passing our security checklist and UAT sign-off.",
  },
  {
    id: "partial-saas",
    title: "Partial SaaS Scope",
    project_lens: "Web / SaaS App",
    raw_text:
      "Looking to build a B2B invoice automation dashboard in React and Python. Must support PDF invoice upload, OCR extraction, and CSV export. We want it scalable for 5k monthly active users. Not sure yet about Stripe billing or who is writing the onboarding copy.",
  },
  {
    id: "contradictory-thread",
    title: "Contradictory / Messy Thread",
    project_lens: "E-Commerce",
    raw_text:
      "Hi! Need an e-commerce store for handmade ceramics. Wait—actually we only need 3 landing pages, no checkout yet... Actually my co-founder says we DO need Razorpay checkout and inventory tracking, etc. Launch must be next Friday, or maybe end of Q3 depending on photography.",
  },
];

export function formatClientQuestionsMessage(
  questions: ClientQuestion[],
  tone: ToneStyle
): string {
  if (questions.length === 0) {
    return "All core scope items are confirmed—no follow-up questions needed.";
  }

  const headerByTone: Record<ToneStyle, string> = {
    concise: "Quick clarifications before we lock the scope & quote:",
    friendly:
      "Hi! Thanks for sharing the details—before we put together an accurate quote, could you quickly clarify these items?",
    formal:
      "Thank you for your project inquiry. To ensure an accurate Statement of Work and fixed-price estimate, please confirm the following items:",
  };

  const footerByTone: Record<ToneStyle, string> = {
    concise: "Reply inline and we'll send the architecture + SOW.",
    friendly:
      "Once we have these, I'll send over the architecture plan and timeline!",
    formal:
      "Upon confirmation of these points, we will issue the finalized Statement of Work.",
  };

  const lines = questions.map(
    (q, idx) => `${idx + 1}. [${q.priority}] ${q.question}`
  );

  return [headerByTone[tone], "", ...lines, "", footerByTone[tone]].join("\n");
}

export interface TextSegment {
  text: string;
  highlight: "none" | "selected" | "vague";
}

export function sliceHighlightedText(
  rawText: string,
  selectedStart: number | null,
  selectedEnd: number | null
): TextSegment[] {
  if (
    selectedStart === null ||
    selectedEnd === null ||
    selectedStart < 0 ||
    selectedEnd <= selectedStart ||
    selectedStart >= rawText.length
  ) {
    return [{ text: rawText, highlight: "none" }];
  }

  const clampedEnd = Math.min(selectedEnd, rawText.length);
  const segments: TextSegment[] = [];
  if (selectedStart > 0) {
    segments.push({ text: rawText.slice(0, selectedStart), highlight: "none" });
  }
  segments.push({
    text: rawText.slice(selectedStart, clampedEnd),
    highlight: "selected",
  });
  if (clampedEnd < rawText.length) {
    segments.push({ text: rawText.slice(clampedEnd), highlight: "none" });
  }
  return segments;
}

export const SESSION_STORAGE_KEY = "brieftobuild.workspace.v1";

export interface WorkspaceSession {
  activeStep: 1 | 2 | 3 | 4;
  rawText: string;
  projectLens: ProjectLens;
  analysis: VerifyResponse | null;
  proceedWithAssumptions: boolean;
  proposal?: ArchitectureProposal | null;
}
