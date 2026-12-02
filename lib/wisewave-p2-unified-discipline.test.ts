/**
 * P2 Unified Response Discipline — deterministic assembly checks.
 * No provider calls. Founder conditional local impl 2026-12-02.
 */
import { describe, expect, it } from "vitest";
import {
  CHAT_SYSTEM_PROMPT,
  P2_UNIFIED_RESPONSE_DISCIPLINE_MARKER,
  P2_ZH_LANGUAGE_CALIBRATION_APPENDIX,
} from "@/lib/wisewave-prompts";
import {
  computeP1TurnHandoffAppendix,
  looksLikeP1DontKnowHowToContinue,
} from "@/lib/wisewave-p1-turn-handoff";

const FOUNDER_EXPLORE =
  "When the person is still exploring, you may ask one open, concrete question grounded in their words if it would meaningfully clarify the inquiry. A grounded observation or explanation without a question is equally valid when it sufficiently addresses the turn. Never ask merely to continue the conversation. Quiet Completion, an explicit pause, and NO_QUESTIONS require no question.";

describe("P2 Diff A–C base prompt", () => {
  it("demotes stronger-response rule naming and carries Level 1–3 + unified discipline", () => {
    expect(CHAT_SYSTEM_PROMPT).not.toMatch(/A stronger response names:/);
    expect(CHAT_SYSTEM_PROMPT).not.toMatch(/If sentence 1 already lands, stop there/);
    expect(CHAT_SYSTEM_PROMPT).toContain("Pattern language (authorship-first)");
    expect(CHAT_SYSTEM_PROMPT).toContain("Interpretation distance:");
    expect(CHAT_SYSTEM_PROMPT).toContain("Level 1 — explicit expression");
    expect(CHAT_SYSTEM_PROMPT).toContain("Level 3 — unsupported");
    expect(CHAT_SYSTEM_PROMPT).toContain("Response discipline (Unified Response Discipline v1 — Aurora)");
    expect(CHAT_SYSTEM_PROMPT).toContain(
      "Do not replace an answer with empty agreement, acknowledgement alone, or an unrelated question"
    );
    expect(CHAT_SYSTEM_PROMPT).toContain("what happens if...");
    expect(P2_UNIFIED_RESPONSE_DISCIPLINE_MARKER).toBe("p2_unified_response_discipline_v1_local");
  });
});

describe("P2 Diff D handoff", () => {
  it("removes override + seeing-only failure; uses Founder exploring wording", () => {
    const prev = process.env.ENABLE_P1_TURN_HANDOFF;
    const prevPreview = process.env.P1_TURN_HANDOFF_ALLOW_HOSTED_PREVIEW;
    process.env.ENABLE_P1_TURN_HANDOFF = "1";
    delete process.env.VERCEL_ENV;
    delete process.env.NEXT_PUBLIC_VERCEL_ENV;
    delete process.env.VERCEL;

    const r = computeP1TurnHandoffAppendix({
      userMessage: "I am still exploring the difference I named.",
    });
    expect(r.applied).toBe(true);
    expect(r.systemAppendix).not.toMatch(/This overrides any earlier instruction/);
    expect(r.systemAppendix).not.toMatch(/seeing-only reply with no question fails/);
    expect(r.systemAppendix).not.toMatch(/A seeing-only reply fails/);
    expect(r.systemAppendix).toContain(
      "This appendix matches Unified Response Discipline v1"
    );
    expect(r.systemAppendix).toContain(FOUNDER_EXPLORE);

    const stuck = computeP1TurnHandoffAppendix({
      userMessage: "I don't know how to continue with this.",
    });
    expect(looksLikeP1DontKnowHowToContinue("I don't know how to continue with this.")).toBe(
      true
    );
    expect(stuck.systemAppendix).toContain(FOUNDER_EXPLORE);
    expect(stuck.systemAppendix).not.toMatch(/A seeing-only reply fails/);

    if (prev === undefined) delete process.env.ENABLE_P1_TURN_HANDOFF;
    else process.env.ENABLE_P1_TURN_HANDOFF = prev;
    if (prevPreview === undefined) delete process.env.P1_TURN_HANDOFF_ALLOW_HOSTED_PREVIEW;
    else process.env.P1_TURN_HANDOFF_ALLOW_HOSTED_PREVIEW = prevPreview;
  });
});

describe("P2 ZH calibration", () => {
  it("is the Founder-locked single paragraph", () => {
    expect(P2_ZH_LANGUAGE_CALIBRATION_APPENDIX).toBe(
      "请使用自然、清晰、克制的中文回应。忠实反映用户已表达的内容，不自行命名隐藏情绪、动机或心理模式。用户明确要求解释时，应直接澄清，而不以空泛认同代替。提问并非必须；当用户自然结束时，不延伸新的议题。遵守统一回应规范及既有安全边界。"
    );
  });
});
