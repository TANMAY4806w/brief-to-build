import { describe, expect, it } from "vitest";
import {
  FALLBACK_PRESETS,
  formatClientQuestionsMessage,
  sliceHighlightedText,
} from "../src/lib/workspaceUtils";
import type { ClientQuestion } from "../src/types/brief";

describe("workspaceUtils", () => {
  it("slices highlighted text accurately for valid offsets", () => {
    const raw = "Build a Next.js dashboard ASAP.";
    const segments = sliceHighlightedText(raw, 8, 25);
    expect(segments).toEqual([
      { text: "Build a ", highlight: "none" },
      { text: "Next.js dashboard", highlight: "selected" },
      { text: " ASAP.", highlight: "none" },
    ]);
  });

  it("returns unhighlighted text when offsets are null or invalid", () => {
    const raw = "Build a fitness app.";
    expect(sliceHighlightedText(raw, null, null)).toEqual([
      { text: raw, highlight: "none" },
    ]);
    expect(sliceHighlightedText(raw, 10, 5)).toEqual([
      { text: raw, highlight: "none" },
    ]);
  });

  it("formats P0/P1/P2 client questions in concise, friendly, and formal tones", () => {
    const questions: ClientQuestion[] = [
      {
        id: "q-1",
        priority: "P0",
        dimension: "timeline",
        question: "What is your target launch date?",
        reason: "Needed for sprint planning",
      },
    ];

    const concise = formatClientQuestionsMessage(questions, "concise");
    const friendly = formatClientQuestionsMessage(questions, "friendly");
    const formal = formatClientQuestionsMessage(questions, "formal");

    expect(concise).toContain("[P0] What is your target launch date?");
    expect(friendly).toContain("Hi!");
    expect(formal).toContain("Statement of Work");
  });

  it("provides 4 realistic fallback presets", () => {
    expect(FALLBACK_PRESETS).toHaveLength(4);
  });
});
