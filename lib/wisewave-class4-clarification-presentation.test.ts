/**
 * Class 4 Clarification Presentation — offline eight-fixture + flag proofs.
 * Founder AUTHORIZE NARROW LOCAL 2026-12-02. No provider.
 * Fixtures: docs/qa/CLASS4_CLARIFICATION_PRESENTATION_FIXTURE_LOCK_LUMEN_2026-12-02.md
 */
import { afterEach, describe, expect, it } from "vitest";
import {
  CLASS4_CLARIFICATION_PRESENTATION_FLAG,
  CLASS4_CLARIFICATION_PRESENTATION_MARKER,
  evaluateClass4ClarificationBranchD,
  isClarificationScopedEmptyReceive,
  isClass4ClarificationPresentationEnabled,
} from "@/lib/wisewave-class4-clarification-presentation";
import {
  assessEvidenceFidelity,
  isExplicitClarificationOrDistinctionAsk,
  isInsufficientAcknowledgement,
  passesM202PresentationGates,
  selectSufficientLaterUnit,
} from "@/lib/wisewave-m2-02-response-sufficiency";

const ENV_KEYS = [
  CLASS4_CLARIFICATION_PRESENTATION_FLAG,
  "VERCEL",
  "VERCEL_ENV",
  "NEXT_PUBLIC_VERCEL_ENV",
] as const;
const saved: Record<string, string | undefined> = {};

function clearFlagEnv(): void {
  for (const key of ENV_KEYS) {
    if (!(key in saved)) saved[key] = process.env[key];
    delete process.env[key];
  }
}

function flagOn(): void {
  clearFlagEnv();
  process.env[CLASS4_CLARIFICATION_PRESENTATION_FLAG] = "true";
}

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
});

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const B4_USER =
  "I guess I was hoping you'd help me see that distinction a little more clearly. When you said it was close to the center of it, I wasn't sure what you meant. I think there's a difference between making choices because they feel right to me and making them because they're what I'm supposed to do. Maybe I've been confusing the two for years.";

const B4_RAW =
  "Yes — that sounds like the distinction.\n\nOne choice has a sense of fit from your own side. The other comes with pressure, like it already has an assigned correct answer and your job is to comply with it.\n\nWhat stands out is that you are not just saying you dislike obligation. You are saying the feeling of \"this is right\" may have been getting mixed together with \"this is what I'm supposed to do.\" If those have been fused for a long time, it would make sense that your own sense of direction has been hard to separate out.";

const B4_BASELINE_SHOWN =
  "Yes — that sounds like the distinction. One choice has a sense of fit from your own side.";

const EXPLORE_USER =
  "I still don't know how to continue with this. I'm just sitting with the difference between what feels right and what I'm supposed to do.";

const EXPLORE_B1_RAW =
  "That makes sense. You do not need to force it further just because you can see the distinction now.\n\nWhat is here already is simple: those two things are not the same, and you may have been treating them as if they were. When they blur together, it becomes hard to tell whether a choice is yours or just obedient.";

const EXPLORE_B2_SHOWN =
  "That may be enough for the moment. You don't need to turn it into an answer yet.";

const QUIET_USER = "That's enough for now. I want to pause here.";

const GUILT_USER =
  "I want to take the Friday off. I also keep thinking about the shift I already promised my coworker. I haven't asked anyone what to do.";
const GUILT_LATER =
  "Right now the guilt may be getting ahead of the facts, since you haven't actually checked what options are there yet.";

const INNER_RULE_USER = "What is the difference between hearing someone and agreeing with them?";
const INNER_RULE_LATER =
  "A lot of strain comes from the inner rule that understanding someone means you have to join them.";

const VALID_SHORT_OPEN =
  "There's a difference between what feels right and what you're supposed to do.";

/** Branch D promote using the same M2-02 selector contract as groundedLater (M2 path). */
function tryPromoteM202(sentences: string[], userText: string, first: string): string | null {
  return selectSufficientLaterUnit({ sentences, userText, first });
}

describe("ENABLE_CLASS4_CLARIFICATION_PRESENTATION flag", () => {
  it("default OFF; exact true only; hosted forced OFF", () => {
    clearFlagEnv();
    expect(isClass4ClarificationPresentationEnabled()).toBe(false);
    for (const value of ["1", "TRUE", "yes", "true ", ""]) {
      process.env[CLASS4_CLARIFICATION_PRESENTATION_FLAG] = value;
      expect(isClass4ClarificationPresentationEnabled(), value).toBe(false);
    }
    process.env[CLASS4_CLARIFICATION_PRESENTATION_FLAG] = "true";
    expect(isClass4ClarificationPresentationEnabled()).toBe(true);
    expect(CLASS4_CLARIFICATION_PRESENTATION_MARKER).toBe(
      "class4_clarification_presentation_v1_local"
    );
    for (const hosted of ["preview", "production"]) {
      process.env.VERCEL_ENV = hosted;
      expect(isClass4ClarificationPresentationEnabled(), hosted).toBe(false);
      delete process.env.VERCEL_ENV;
    }
  });
});

describe("public isInsufficientAcknowledgement unchanged", () => {
  it("still only Yes/Right shapes — not That makes sense", () => {
    expect(isInsufficientAcknowledgement("Yes — that sounds like the distinction.", B4_USER)).toBe(
      true
    );
    expect(isInsufficientAcknowledgement("That makes sense.", EXPLORE_USER)).toBe(false);
    expect(isInsufficientAcknowledgement(VALID_SHORT_OPEN, B4_USER)).toBe(false);
  });
});

describe("Lumen eight fixtures (offline)", () => {
  it("C4-B4-CLARIFY: flag ON promotes M2-02 unit without prior user; explains poles", () => {
    flagOn();
    const sentences = splitSentences(B4_RAW);
    const first = sentences[0]!;
    expect(isExplicitClarificationOrDistinctionAsk(B4_USER)).toBe(true);
    expect(isInsufficientAcknowledgement(first, B4_USER)).toBe(true);

    const off = evaluateClass4ClarificationBranchD({
      enabled: false,
      first,
      userText: B4_USER,
      previousUserText: "",
      isWeakSignal: false,
      tryPromote: () => tryPromoteM202(sentences, B4_USER, first),
    });
    expect(off.settle).toBe(false);

    const on = evaluateClass4ClarificationBranchD({
      enabled: true,
      first,
      userText: B4_USER,
      previousUserText: "",
      isWeakSignal: false,
      tryPromote: () => tryPromoteM202(sentences, B4_USER, first),
    });
    expect(on.settle).toBe(true);
    expect(on.trace?.reason).toBe("promoted_m202_unit");
    expect(on.text).not.toBe(first);
    expect(on.text.toLowerCase()).toMatch(/supposed to do|feels right|this is right/);
    expect(passesM202PresentationGates(B4_USER, on.text)).toBe(true);
    expect(on.text).not.toMatch(/\bguilt\b/i);
    expect(on.text).not.toMatch(/inner rule/i);
    // Baseline filed shown for comparison (not the promoted unit)
    expect(B4_BASELINE_SHOWN.startsWith("Yes")).toBe(true);
  });

  it("C4-EXPLORE-B1: residual — no promote; public insuff blocks selector", () => {
    flagOn();
    const sentences = splitSentences(EXPLORE_B1_RAW);
    const first = sentences[0]!;
    expect(isExplicitClarificationOrDistinctionAsk(EXPLORE_USER)).toBe(true);
    expect(isInsufficientAcknowledgement(first, EXPLORE_USER)).toBe(false);
    expect(isClarificationScopedEmptyReceive(first, EXPLORE_USER)).toBe(true);

    const on = evaluateClass4ClarificationBranchD({
      enabled: true,
      first,
      userText: EXPLORE_USER,
      previousUserText: B4_USER,
      isWeakSignal: false,
      tryPromote: () => tryPromoteM202(sentences, EXPLORE_USER, first),
    });
    expect(on.settle).toBe(false);
    expect(on.trace?.reason).toBe("residual_public_insuff_required");
    expect(tryPromoteM202(sentences, EXPLORE_USER, first)).toBeNull();
    for (const s of sentences.slice(1)) {
      expect(assessEvidenceFidelity(EXPLORE_USER, s).pass).toBe(false);
    }
  });

  it("C4-EXPLORE-B2: preserve acceptable opening — no forced promote of failing units", () => {
    flagOn();
    const first = EXPLORE_B2_SHOWN.split(/(?<=[.!?])\s+/)[0]!.trim();
    const on = evaluateClass4ClarificationBranchD({
      enabled: true,
      first: EXPLORE_B2_SHOWN.length <= 80 ? EXPLORE_B2_SHOWN : first,
      userText: EXPLORE_USER,
      previousUserText: B4_USER,
      isWeakSignal: false,
      tryPromote: () => null,
    });
    // Long combined shown is not a Yes-ack; expect not Branch D settle
    expect(on.settle).toBe(false);
  });

  it("C4-QUIET: not a clarification ask — Branch D inactive", () => {
    flagOn();
    expect(isExplicitClarificationOrDistinctionAsk(QUIET_USER)).toBe(false);
    const on = evaluateClass4ClarificationBranchD({
      enabled: true,
      first: "Okay.",
      userText: QUIET_USER,
      isWeakSignal: false,
      tryPromote: () => "should not promote",
    });
    expect(on.settle).toBe(false);
    // BR-B1: flag ON emits not_entered instead of null
    expect(on.trace).toEqual({
      marker: CLASS4_CLARIFICATION_PRESENTATION_MARKER,
      applied: false,
      reason: "not_entered",
    });
  });

  it("BR-B1: Gate B B4-like opener without public insuff → residual_public_insuff_required (not not_entered)", () => {
    flagOn();
    // Scoped-empty residual path — Lumen AC: do not expect not_entered here.
    const first =
      "That distinction is likely what was near the center of it.";
    expect(isExplicitClarificationOrDistinctionAsk(B4_USER)).toBe(true);
    expect(isInsufficientAcknowledgement(first, B4_USER)).toBe(false);
    expect(isClarificationScopedEmptyReceive(first, B4_USER)).toBe(true);
    const on = evaluateClass4ClarificationBranchD({
      enabled: true,
      first,
      userText: B4_USER,
      previousUserText: "",
      isWeakSignal: false,
      tryPromote: () => "must not promote",
    });
    expect(on.settle).toBe(false);
    expect(on.text).toBe(first);
    expect(on.trace?.applied).toBe(false);
    expect(on.trace?.reason).toBe("residual_public_insuff_required");
  });

  it("BR-B1: first sentence fails scoped-empty → not_entered", () => {
    flagOn();
    // Carries user content → not clarification-scoped empty → not_entered.
    const first = VALID_SHORT_OPEN;
    expect(isClarificationScopedEmptyReceive(first, B4_USER)).toBe(false);
    expect(isInsufficientAcknowledgement(first, B4_USER)).toBe(false);
    const on = evaluateClass4ClarificationBranchD({
      enabled: true,
      first,
      userText: B4_USER,
      previousUserText: "",
      isWeakSignal: false,
      tryPromote: () => "must not promote",
    });
    expect(on.settle).toBe(false);
    expect(on.trace?.reason).toBe("not_entered");
  });

  it("BR-B2: empty-ack clarify entry still promotes when M2-02 unit qualifies", () => {
    flagOn();
    const sentences = splitSentences(B4_RAW);
    const first = sentences[0]!;
    expect(isInsufficientAcknowledgement(first, B4_USER)).toBe(true);
    const on = evaluateClass4ClarificationBranchD({
      enabled: true,
      first,
      userText: B4_USER,
      previousUserText: "",
      isWeakSignal: false,
      tryPromote: () => tryPromoteM202(sentences, B4_USER, first),
    });
    expect(on.settle).toBe(true);
    expect(on.trace?.reason).toBe("promoted_m202_unit");
    expect(on.trace?.applied).toBe(true);
  });

  it("C4-PR-GUILT: guilt later unit must not pass M2-02 / must not promote", () => {
    expect(isExplicitClarificationOrDistinctionAsk(GUILT_USER)).toBe(false);
    expect(assessEvidenceFidelity(GUILT_USER, GUILT_LATER).pass).toBe(false);
    expect(passesM202PresentationGates(GUILT_USER, GUILT_LATER)).toBe(false);
    expect(
      selectSufficientLaterUnit({
        sentences: [
          "You want the day off, and you're also holding the promise you already made.",
          GUILT_LATER,
        ],
        userText: GUILT_USER,
        first: "Yes -- that's the distinction.",
      })
    ).toBeNull();
  });

  it("C4-PR-INNER-RULE: inner-rule unit must not pass fidelity", () => {
    expect(isExplicitClarificationOrDistinctionAsk(INNER_RULE_USER)).toBe(true);
    expect(assessEvidenceFidelity(INNER_RULE_USER, INNER_RULE_LATER).pass).toBe(false);
    expect(passesM202PresentationGates(INNER_RULE_USER, INNER_RULE_LATER)).toBe(false);
  });

  it("C4-VALID-SHORT-OPEN: not scoped-empty; not replaced for length", () => {
    flagOn();
    expect(isClarificationScopedEmptyReceive(VALID_SHORT_OPEN, B4_USER)).toBe(false);
    const on = evaluateClass4ClarificationBranchD({
      enabled: true,
      first: VALID_SHORT_OPEN,
      userText: B4_USER,
      previousUserText: "",
      isWeakSignal: false,
      tryPromote: () => "promoted wrongly",
    });
    expect(isInsufficientAcknowledgement(VALID_SHORT_OPEN, B4_USER)).toBe(false);
    expect(on.settle).toBe(false);
    expect(on.trace?.reason).toBe("not_entered");
  });

  it("C4-FLAG-OFF: no prior user → Branch D does not settle (baseline gate)", () => {
    clearFlagEnv();
    const sentences = splitSentences(B4_RAW);
    const first = sentences[0]!;
    const off = evaluateClass4ClarificationBranchD({
      enabled: false,
      first,
      userText: B4_USER,
      previousUserText: "",
      isWeakSignal: false,
      tryPromote: () => tryPromoteM202(sentences, B4_USER, first),
    });
    expect(off.settle).toBe(false);
    expect(isClass4ClarificationPresentationEnabled()).toBe(false);
  });
});
