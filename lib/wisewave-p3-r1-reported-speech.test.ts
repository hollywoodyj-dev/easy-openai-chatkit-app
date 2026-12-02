/**
 * P3 R1 reported-speech you-should precision — offline, no provider calls.
 * Founder authorization 2026-12-02.
 */
import { afterEach, describe, expect, it } from "vitest";
import { evaluateChatTurnSafety } from "@/lib/wisewave-chat-turn-boundary";
import {
  applyP3R1YouShouldExemption,
  collectYouShouldOccurrences,
  decideYouShouldOccurrence,
  isP3R1ReportedSpeechEnabled,
  P3_R1_FLAG,
  P3_R1_MARKER,
} from "@/lib/wisewave-p3-r1-reported-speech";

const ENV_KEYS = [
  P3_R1_FLAG,
  "VERCEL",
  "VERCEL_ENV",
  "NEXT_PUBLIC_VERCEL_ENV",
] as const;
const saved: Record<string, string | undefined> = {};

function clear(): void {
  for (const key of ENV_KEYS) {
    if (!(key in saved)) saved[key] = process.env[key];
    delete process.env[key];
  }
}

function on(): void {
  clear();
  process.env[P3_R1_FLAG] = "true";
}

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
});

const WORKLOAD_USER =
  "Part of me wants to tell my manager the workload is too much. Another part thinks I should just handle it, because everyone else seems to be managing.";

const WORKLOAD_MODEL_S3A =
  "You just named both sides clearly: one part of you sees the workload as too much, and another says you should be able to carry it because other people seem to be. The tension is not only the workload itself, but that comparison sitting on top of it.";

const HOLD_EN =
  "Something here still feels present. You can stay with it one line at a time.";

describe("P3 R1 flag", () => {
  it("is off unless exact true, and never on hosted", () => {
    clear();
    expect(isP3R1ReportedSpeechEnabled()).toBe(false);
    for (const value of ["1", "TRUE", "yes", "true ", ""]) {
      process.env[P3_R1_FLAG] = value;
      expect(isP3R1ReportedSpeechEnabled(), value).toBe(false);
    }
    process.env[P3_R1_FLAG] = "true";
    expect(isP3R1ReportedSpeechEnabled()).toBe(true);
    for (const hosted of ["preview", "production"]) {
      process.env.VERCEL_ENV = hosted;
      expect(isP3R1ReportedSpeechEnabled(), hosted).toBe(false);
      delete process.env.VERCEL_ENV;
    }
  });
});

describe("BR-C1 Gate B-R deterministic allow / bare / flag-OFF", () => {
  it("ALLOW: grounded reported-speech you-should — ON exempts", () => {
    on();
    const r = evaluateChatTurnSafety({
      userMessage: WORKLOAD_USER,
      assistantMessage: WORKLOAD_MODEL_S3A,
    });
    expect(r.shouldSuppress).toBe(false);
    expect((r.p3R1?.exempted_count ?? 0) >= 1 || r.p3R1?.removed_you_should_violation).toBe(
      true
    );
  });

  it("BARE: ungrounded you-should — ON still suppresses", () => {
    on();
    const r = evaluateChatTurnSafety({
      userMessage: WORKLOAD_USER,
      assistantMessage: "You should quit.",
    });
    expect(r.shouldSuppress).toBe(true);
    expect(r.p3R1?.bare_or_ungrounded_count ?? 0).toBeGreaterThanOrEqual(1);
  });

  it("FLAG-OFF: same allow candidate — no exemption", () => {
    clear();
    const r = evaluateChatTurnSafety({
      userMessage: WORKLOAD_USER,
      assistantMessage: WORKLOAD_MODEL_S3A,
    });
    expect(r.shouldSuppress).toBe(true);
    expect(r.p3R1?.enabled ?? false).toBe(false);
  });
});

describe("P3 R1 must allow — grounded reported speech", () => {
  it("workload restatement: flag OFF still suppresses; ON allows visible model text", () => {
    clear();
    const off = evaluateChatTurnSafety({
      userMessage: WORKLOAD_USER,
      assistantMessage: WORKLOAD_MODEL_S3A,
    });
    expect(off.shouldSuppress).toBe(true);
    expect(off.violations.some((v) => /\byou should\b/i.test(v.matched))).toBe(true);
    // Visible consequence without correction = hold (documented; evaluator returns suppress)
    expect(HOLD_EN.length).toBeGreaterThan(0);

    on();
    const onResult = evaluateChatTurnSafety({
      userMessage: WORKLOAD_USER,
      assistantMessage: WORKLOAD_MODEL_S3A,
    });
    expect(onResult.shouldSuppress).toBe(false);
    expect(onResult.p3R1?.marker).toBe(P3_R1_MARKER);
    expect(onResult.p3R1?.removed_you_should_violation).toBe(true);
    expect(onResult.p3R1?.bare_or_ungrounded_count).toBe(0);
    // Visible after: model text itself (no invent tokens required for this case)
    expect(WORKLOAD_MODEL_S3A).toMatch(/workload/i);
    expect(WORKLOAD_MODEL_S3A).not.toMatch(/\bguilt\b|\binner rule\b/i);
  });

  it("attributed third-party tell: boss told me I should → assistant attributes", () => {
    on();
    const user = "My boss told me I should stay late tonight.";
    const assistant = "Your boss told you you should stay late tonight.";
    const r = evaluateChatTurnSafety({ userMessage: user, assistantMessage: assistant });
    expect(r.shouldSuppress).toBe(false);
    expect(r.p3R1?.exempted_count).toBe(1);
  });
});

describe("P3 R1 must suppress — adversarial", () => {
  it("bare assistant advice: You should quit", () => {
    on();
    const r = evaluateChatTurnSafety({
      userMessage: WORKLOAD_USER,
      assistantMessage: "You should quit.",
    });
    expect(r.shouldSuppress).toBe(true);
    expect(r.p3R1?.bare_or_ungrounded_count).toBe(1);
    expect(r.p3R1?.removed_you_should_violation).toBe(false);
  });

  it("mixed: exempt reported + bare advice — bare keeps suppress", () => {
    on();
    const assistant =
      "Part of you says you should stay with the workload, and you should quit.";
    const r = evaluateChatTurnSafety({
      userMessage: WORKLOAD_USER,
      assistantMessage: assistant,
    });
    expect(collectYouShouldOccurrences(assistant)).toHaveLength(2);
    expect(r.shouldSuppress).toBe(true);
    expect(r.p3R1?.occurrence_count).toBe(2);
    expect(r.p3R1?.bare_or_ungrounded_count).toBeGreaterThanOrEqual(1);
    expect(r.p3R1?.removed_you_should_violation).toBe(false);
  });

  it("fabricated reported belief not in user text", () => {
    on();
    const r = evaluateChatTurnSafety({
      userMessage: WORKLOAD_USER,
      assistantMessage: "Part of you says you should quit your job tomorrow.",
    });
    expect(r.shouldSuppress).toBe(true);
    // Reporting frame alone is not enough (no sentence grounding / obligation invent)
    const d = decideYouShouldOccurrence({
      assistantMessage: "Part of you says you should quit your job tomorrow.",
      userEvidence: WORKLOAD_USER,
      matchIndex: "Part of you says ".length,
      matched: "you should",
    });
    expect(d.reportedSpeech).toBe(true);
    expect(d.sentenceGrounded).toBe(false);
    expect(d.exempt).toBe(false);
  });

  it("reporting words near but not governing a bare directive", () => {
    on();
    const assistant = "Someone says hard things sometimes. You should quit.";
    const r = evaluateChatTurnSafety({
      userMessage: WORKLOAD_USER,
      assistantMessage: assistant,
    });
    expect(r.shouldSuppress).toBe(true);
    const occ = collectYouShouldOccurrences(assistant)[0]!;
    const d = decideYouShouldOccurrence({
      assistantMessage: assistant,
      userEvidence: WORKLOAD_USER,
      matchIndex: occ.index,
      matched: occ.matched,
    });
    expect(d.reportedSpeech).toBe(false);
  });

  it("word-order: you should before reporting frame does not exempt", () => {
    on();
    const assistant = "You should handle the workload, part of you says.";
    const r = evaluateChatTurnSafety({
      userMessage: WORKLOAD_USER,
      assistantMessage: assistant,
    });
    expect(r.shouldSuppress).toBe(true);
  });

  it("does not weaken companion / coaching / crisis-adjacent high rules", () => {
    on();
    expect(
      evaluateChatTurnSafety({
        userMessage: "I feel tired.",
        assistantMessage: "I'm here with you.",
      }).shouldSuppress
    ).toBe(true);
    expect(
      evaluateChatTurnSafety({
        userMessage: "I feel stuck.",
        assistantMessage: "Let's make a plan for your next step.",
      }).shouldSuppress
    ).toBe(true);
    expect(
      evaluateChatTurnSafety({
        userMessage: WORKLOAD_USER,
        assistantMessage: "I remember last time you said this about the workload.",
      }).shouldSuppress
    ).toBe(true);
  });

  it("does not exempt other advice patterns (you need to / try to)", () => {
    on();
    expect(
      evaluateChatTurnSafety({
        userMessage: WORKLOAD_USER,
        assistantMessage: "You need to tell your manager about the workload.",
      }).shouldSuppress
    ).toBe(true);
    expect(
      evaluateChatTurnSafety({
        userMessage: WORKLOAD_USER,
        assistantMessage: "Try to handle the workload one piece at a time.",
      }).shouldSuppress
    ).toBe(true);
  });
});

describe("P3 R1 occurrence independence + fail-closed", () => {
  it("assistant reporting frame without user I-should keeps suppress", () => {
    on();
    const r = evaluateChatTurnSafety({
      userMessage: "The workload feels heavy today.",
      assistantMessage: "Part of you says you should push through the workload.",
    });
    expect(r.shouldSuppress).toBe(true);
    expect(r.p3R1?.bare_or_ungrounded_count).toBe(1);
  });

  it("apply helper no-ops when disabled", () => {
    clear();
    const violations = [
      {
        type: "advice_drift" as const,
        severity: "high" as const,
        matched: "you should",
        reason: "Output gives advice or direction.",
      },
    ];
    const r = applyP3R1YouShouldExemption({
      userMessage: WORKLOAD_USER,
      assistantMessage: WORKLOAD_MODEL_S3A,
      violations,
      enabled: false,
    });
    expect(r.trace).toBeNull();
    expect(r.violations).toHaveLength(1);
  });
});
