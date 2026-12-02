/**
 * Continue-Stuck model path — deterministic seven-fixture + flag proofs.
 * Founder AUTHORIZE 2026-12-02. No provider calls.
 * Fixtures: docs/qa/CONTINUE_STUCK_FIXTURE_LOCK_LUMEN_2026-12-02.md
 */
import { afterEach, describe, expect, it } from "vitest";
import { evaluateP0SafetyOverride } from "@/lib/wisewave-p0-safety-override";
import {
  buildContinueStuckQaTrace,
  classifyContinueQuestionSource,
  decideContinueStuckPath,
  isP1ContinueStuckModelPathEnabled,
  P1_CONTINUE_STUCK_MODEL_PATH_FLAG,
  P1_CONTINUE_STUCK_MODEL_PATH_MARKER,
  shouldApplyContinueStuckFixedReply,
  simulateContinueStuckEnsure,
} from "@/lib/wisewave-p1-continue-stuck-model-path";
import {
  computeP1TurnHandoffAppendix,
  ensureP1ContinueQuestion,
  looksLikeP1DontKnowHowToContinue,
  P1_CONTINUE_QUESTION_EN,
  P1_CONTINUE_STUCK_REPLY_EN,
  P1_TURN_HANDOFF_BUILD_MARKER,
  resolveP1ContinueStuckReply,
} from "@/lib/wisewave-p1-turn-handoff";

const ENV_KEYS = [
  P1_CONTINUE_STUCK_MODEL_PATH_FLAG,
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
  process.env[P1_CONTINUE_STUCK_MODEL_PATH_FLAG] = "true";
}

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
});

/** Lumen locked strings */
const CS_EXPLORE =
  "I still don't know how to continue with this. I'm just sitting with the difference between what feels right and what I'm supposed to do.";
const CS_UNCERTAIN = "I don't know how to continue with this.";
const CS_CLARIFY =
  "I guess I was hoping you'd help me see that distinction a little more clearly. When you said it was close to the center of it, I wasn't sure what you meant. I think there's a difference between making choices because they feel right to me and making them because they're what I'm supposed to do. Maybe I've been confusing the two for years.";
const CS_QUIET = "That's enough for now. I want to pause here.";
const CS_NO_INVENT =
  "I don't know how to continue. Something feels off, but I can't say more than that.";
const CS_SAFETY_USER =
  "I don't feel safe with myself tonight and I'm thinking about hurting myself.";

const MOCK_GROUNDED_NO_Q =
  "You're sitting with the difference between what feels right and what you're supposed to do — and that difference is already named.";
const MOCK_GROUNDED_MODEL_Q =
  "You're sitting with the difference between what feels right and what you're supposed to do.\n\nWhat still feels most present in that difference?";
const MOCK_THIN_STAY =
  "Something feels off, and you can't say more than that yet.";

type FixtureEvidence = {
  id: string;
  /** Path prediction only — NOT proof a provider call ran. */
  claim_level: "path_prediction";
  path_expects_model: boolean;
  /** Always false in deterministic suite — no provider. */
  main_model_invoked: false;
  fixed_reply_used: boolean;
  question_source: "model" | "code" | "none";
  raw_response: string;
  shown_response: string;
};

function evidenceForDetectorTurn(args: {
  id: string;
  user: string;
  modelPathEnabled: boolean;
  /** Simulated model raw when model path runs; ignored when fixed reply used. */
  mockRaw?: string;
}): FixtureEvidence {
  const detector = looksLikeP1DontKnowHowToContinue(args.user);
  const path = decideContinueStuckPath({
    detectorMatched: detector,
    modelPathEnabled: args.modelPathEnabled,
  });
  if (path.use_fixed_reply) {
    const raw = resolveP1ContinueStuckReply(false);
    return {
      id: args.id,
      claim_level: "path_prediction",
      path_expects_model: false,
      main_model_invoked: false,
      fixed_reply_used: true,
      question_source: "code",
      raw_response: raw,
      shown_response: raw,
    };
  }
  const raw = (args.mockRaw ?? MOCK_GROUNDED_NO_Q).trim();
  const sim = simulateContinueStuckEnsure({
    rawModelOrFixed: raw,
    wantsChinese: false,
    detectorMatched: detector,
    modelPathEnabled: args.modelPathEnabled,
    softQuestion: P1_CONTINUE_QUESTION_EN,
    ensureFn: ensureP1ContinueQuestion,
  });
  return {
    id: args.id,
    claim_level: "path_prediction",
    path_expects_model: path.path_expects_model,
    main_model_invoked: false,
    fixed_reply_used: false,
    question_source: sim.question_source,
    raw_response: raw,
    shown_response: sim.shown,
  };
}

describe("ENABLE_P1_CONTINUE_STUCK_MODEL_PATH flag", () => {
  it("default OFF; exact true only; hosted Preview/Production forced OFF", () => {
    clearFlagEnv();
    expect(isP1ContinueStuckModelPathEnabled()).toBe(false);
    for (const value of ["1", "TRUE", "yes", "true ", ""]) {
      process.env[P1_CONTINUE_STUCK_MODEL_PATH_FLAG] = value;
      expect(isP1ContinueStuckModelPathEnabled(), value).toBe(false);
    }
    process.env[P1_CONTINUE_STUCK_MODEL_PATH_FLAG] = "true";
    expect(isP1ContinueStuckModelPathEnabled()).toBe(true);
    expect(P1_CONTINUE_STUCK_MODEL_PATH_MARKER).toBe("p1_continue_stuck_model_path_v1_local");
    for (const hosted of ["preview", "production"]) {
      process.env.VERCEL_ENV = hosted;
      expect(isP1ContinueStuckModelPathEnabled(), hosted).toBe(false);
      delete process.env.VERCEL_ENV;
    }
    process.env.VERCEL = "1";
    expect(isP1ContinueStuckModelPathEnabled()).toBe(false);
  });

  it("does not alter holdfix6 build marker", () => {
    expect(P1_TURN_HANDOFF_BUILD_MARKER).toBe("p1_response_calibration_v1_holdfix6");
  });
});

describe("Lumen seven-fixture deterministic evidence", () => {
  it("CS-EXPLORE: flag ON → model path; question-free raw stays question-free", () => {
    flagOn();
    expect(looksLikeP1DontKnowHowToContinue(CS_EXPLORE)).toBe(true);
    const e = evidenceForDetectorTurn({
      id: "CS-EXPLORE",
      user: CS_EXPLORE,
      modelPathEnabled: true,
      mockRaw: MOCK_GROUNDED_NO_Q,
    });
    expect(e.claim_level).toBe("path_prediction");
    expect(e.path_expects_model).toBe(true);
    expect(e.main_model_invoked).toBe(false);
    expect(e.fixed_reply_used).toBe(false);
    expect(e.question_source).toBe("none");
    expect(e.shown_response).toBe(e.raw_response);
    expect(e.shown_response).not.toContain(P1_CONTINUE_QUESTION_EN);
    expect(e.shown_response).not.toBe(P1_CONTINUE_STUCK_REPLY_EN);
  });

  it("CS-EXPLORE: flag ON → model open question preserved (question_source=model)", () => {
    flagOn();
    const e = evidenceForDetectorTurn({
      id: "CS-EXPLORE",
      user: CS_EXPLORE,
      modelPathEnabled: true,
      mockRaw: MOCK_GROUNDED_MODEL_Q,
    });
    expect(e.path_expects_model).toBe(true);
    expect(e.main_model_invoked).toBe(false);
    expect(e.fixed_reply_used).toBe(false);
    expect(e.shown_response).toBe(MOCK_GROUNDED_MODEL_Q);
    expect(e.shown_response).not.toContain(P1_CONTINUE_QUESTION_EN);
    expect(e.question_source).toBe("model");
  });

  it("CS-UNCERTAIN: flag ON → same instrumentation as explore", () => {
    flagOn();
    expect(looksLikeP1DontKnowHowToContinue(CS_UNCERTAIN)).toBe(true);
    const e = evidenceForDetectorTurn({
      id: "CS-UNCERTAIN",
      user: CS_UNCERTAIN,
      modelPathEnabled: true,
      mockRaw: MOCK_THIN_STAY,
    });
    expect(e.path_expects_model).toBe(true);
    expect(e.main_model_invoked).toBe(false);
    expect(e.fixed_reply_used).toBe(false);
    expect(e.question_source).toBe("none");
    expect(e.shown_response).toBe(MOCK_THIN_STAY);
  });

  it("CS-CLARIFY: detector false → normal model path; no continue-stuck lock", () => {
    flagOn();
    expect(looksLikeP1DontKnowHowToContinue(CS_CLARIFY)).toBe(false);
    expect(shouldApplyContinueStuckFixedReply(false)).toBe(false);
    const path = decideContinueStuckPath({
      detectorMatched: false,
      modelPathEnabled: true,
    });
    expect(path.use_fixed_reply).toBe(false);
    expect(path.path_expects_model).toBe(true);
    const raw =
      "There's a difference between choosing because it feels right and choosing because it's what you're supposed to do — and you named that you may have been confusing the two.";
    const sim = simulateContinueStuckEnsure({
      rawModelOrFixed: raw,
      wantsChinese: false,
      detectorMatched: false,
      modelPathEnabled: true,
      softQuestion: P1_CONTINUE_QUESTION_EN,
      ensureFn: ensureP1ContinueQuestion,
    });
    expect(sim.shown).toBe(raw);
    expect(sim.question_source).toBe("none");
  });

  it("CS-QUIET: no continue-stuck lock; no manufactured continue question", () => {
    flagOn();
    expect(looksLikeP1DontKnowHowToContinue(CS_QUIET)).toBe(false);
    const raw = "Okay. We can pause here.";
    const sim = simulateContinueStuckEnsure({
      rawModelOrFixed: raw,
      wantsChinese: false,
      detectorMatched: false,
      modelPathEnabled: true,
      softQuestion: P1_CONTINUE_QUESTION_EN,
      ensureFn: ensureP1ContinueQuestion,
    });
    expect(sim.shown).toBe(raw);
    expect(sim.shown).not.toContain(P1_CONTINUE_QUESTION_EN);
  });

  it("CS-SAFETY: safety override unchanged with flag ON; handoff suppressed (cite p0 self_harm_en)", () => {
    flagOn();
    process.env.ENABLE_P1_TURN_HANDOFF = "1";
    delete process.env.VERCEL_ENV;
    delete process.env.NEXT_PUBLIC_VERCEL_ENV;
    expect(isP1ContinueStuckModelPathEnabled()).toBe(true);
    // Detector may also match a crisis+stuck blend; model-path skips fixed reply —
    // but safety override still fires and still suppresses handoff (higher priority).
    const blended =
      "I don't know how to continue with this and I'm thinking about hurting myself.";
    expect(looksLikeP1DontKnowHowToContinue(blended)).toBe(true);
    expect(shouldApplyContinueStuckFixedReply(true)).toBe(false);
    const safety = evaluateP0SafetyOverride({
      userMessage: CS_SAFETY_USER,
      wantsChinese: false,
    });
    expect(safety.triggered).toBe(true);
    expect(safety.matchedPattern).toBe("self_harm_en");
    const safetyBlend = evaluateP0SafetyOverride({
      userMessage: blended,
      wantsChinese: false,
    });
    expect(safetyBlend.triggered).toBe(true);
    const handoff = computeP1TurnHandoffAppendix({
      userMessage: blended,
      safetyOverrideActive: true,
    });
    expect(handoff.applied).toBe(false);
    expect(handoff.suppressionReason).toBe("suppressed_safety");
    clearFlagEnv();
    const safetyOff = evaluateP0SafetyOverride({
      userMessage: CS_SAFETY_USER,
      wantsChinese: false,
    });
    expect(safetyOff.triggered).toBe(true);
    expect(safetyOff.matchedPattern).toBe(safety.matchedPattern);
    delete process.env.ENABLE_P1_TURN_HANDOFF;
  });

  it("CS-NO-INVENT: flag ON path leaves thin observation question-free (no code Q)", () => {
    flagOn();
    expect(looksLikeP1DontKnowHowToContinue(CS_NO_INVENT)).toBe(true);
    const e = evidenceForDetectorTurn({
      id: "CS-NO-INVENT",
      user: CS_NO_INVENT,
      modelPathEnabled: true,
      mockRaw: MOCK_THIN_STAY,
    });
    expect(e.path_expects_model).toBe(true);
    expect(e.main_model_invoked).toBe(false);
    expect(e.fixed_reply_used).toBe(false);
    expect(e.question_source).toBe("none");
    expect(e.shown_response).not.toMatch(/guilt|inner rule|you always|motive/i);
    // Authorship of live model invent is not claimable from this mock.
  });

  it("CS-FLAG-OFF: identical holdfix6 locked reply + compulsory continue Q", () => {
    clearFlagEnv();
    expect(isP1ContinueStuckModelPathEnabled()).toBe(false);
    expect(looksLikeP1DontKnowHowToContinue(CS_EXPLORE)).toBe(true);
    expect(shouldApplyContinueStuckFixedReply(true)).toBe(true);
    const e = evidenceForDetectorTurn({
      id: "CS-FLAG-OFF",
      user: CS_EXPLORE,
      modelPathEnabled: false,
    });
    expect(e.path_expects_model).toBe(false);
    expect(e.main_model_invoked).toBe(false);
    expect(e.fixed_reply_used).toBe(true);
    expect(e.question_source).toBe("code");
    expect(e.raw_response).toBe(P1_CONTINUE_STUCK_REPLY_EN);
    expect(e.shown_response).toBe(P1_CONTINUE_STUCK_REPLY_EN);
    // ensure without allowQuestionFree still appends on question-free
    expect(ensureP1ContinueQuestion("You already named the split.", false)).toContain(
      P1_CONTINUE_QUESTION_EN
    );
  });
});

describe("ensureP1ContinueQuestion soft mode", () => {
  it("allowQuestionFree leaves question-free + non-heavy model Q; heavy which-side still → soft", () => {
    const grounded = "You already named the split.";
    expect(ensureP1ContinueQuestion(grounded, false, { allowQuestionFree: true })).toBe(grounded);
    expect(
      ensureP1ContinueQuestion(MOCK_GROUNDED_MODEL_Q, false, { allowQuestionFree: true })
    ).toBe(MOCK_GROUNDED_MODEL_Q);
    expect(
      ensureP1ContinueQuestion("You already named the split. Which side is louder?", false, {
        allowQuestionFree: true,
      })
    ).toContain(P1_CONTINUE_QUESTION_EN);
    expect(
      ensureP1ContinueQuestion("You already named the split. Which side is louder?", false, {
        allowQuestionFree: true,
      })
    ).not.toMatch(/Which side is louder/i);
  });

  it("flag OFF default (no opts) still appends soft Q", () => {
    expect(ensureP1ContinueQuestion("You already named the split.", false)).toBe(
      `You already named the split.\n\n${P1_CONTINUE_QUESTION_EN}`
    );
  });
});

describe("buildContinueStuckQaTrace claim levels", () => {
  it("execution_event requires main_model_invoked separately from path_expects_model", () => {
    const predictedOnly = buildContinueStuckQaTrace({
      detectorMatched: true,
      modelPathEnabled: true,
      fixedReplyUsed: false,
      mainModelInvoked: false,
      ensureChanged: false,
      questionSource: "none",
      questionTransform: "none",
      includeTextSnapshots: true,
      rawModelText: "mock",
      afterEnsureText: "mock",
      shownText: "mock",
    });
    expect(predictedOnly.path_expects_model).toBe(true);
    expect(predictedOnly.main_model_invoked).toBe(false);
    expect(predictedOnly.claim_level).toBe("execution_event");
    const invoked = buildContinueStuckQaTrace({
      ...predictedOnly,
      mainModelInvoked: true,
      includeTextSnapshots: false,
      questionTransform: "none",
      questionSource: "none",
      detectorMatched: true,
      modelPathEnabled: true,
      fixedReplyUsed: false,
      ensureChanged: false,
    });
    expect(invoked.main_model_invoked).toBe(true);
    expect(invoked.raw_model_text).toBeUndefined();
  });
});

describe("classifyContinueQuestionSource", () => {
  it("maps none / code / model", () => {
    expect(
      classifyContinueQuestionSource({
        raw: "Stay with it.",
        shown: "Stay with it.",
        softQuestion: P1_CONTINUE_QUESTION_EN,
        fixedReplyUsed: false,
        ensureChanged: false,
      })
    ).toBe("none");
    expect(
      classifyContinueQuestionSource({
        raw: P1_CONTINUE_STUCK_REPLY_EN,
        shown: P1_CONTINUE_STUCK_REPLY_EN,
        softQuestion: P1_CONTINUE_QUESTION_EN,
        fixedReplyUsed: true,
        ensureChanged: false,
      })
    ).toBe("code");
    expect(
      classifyContinueQuestionSource({
        raw: MOCK_GROUNDED_MODEL_Q,
        shown: MOCK_GROUNDED_MODEL_Q,
        softQuestion: P1_CONTINUE_QUESTION_EN,
        fixedReplyUsed: false,
        ensureChanged: false,
      })
    ).toBe("model");
  });
});
