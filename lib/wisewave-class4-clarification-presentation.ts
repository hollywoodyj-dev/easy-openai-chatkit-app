/**
 * Class 4 Clarification Presentation — LOCAL SWITCH, DEFAULT OFF.
 * Founder 2026-12-02 NARROW local implementation. Not a release.
 *
 * Exact ENABLE_CLASS4_CLARIFICATION_PRESENTATION=true.
 * Hosted Preview / Production forced OFF.
 * Independent of ENABLE_PRESENTATION_RECOVERY.
 *
 * Private empty-receive may record residual insufficiency but does NOT authorize
 * promotion. Promotion still requires public isInsufficientAcknowledgement via
 * selectSufficientLaterUnit / groundedLaterEnglishUnit M2-02 path.
 */

import { replyHasEnterableQuestion } from "@/lib/wisewave-p1-turn-handoff";
import {
  countCarriedUserContentBigrams,
  firstSentencePreservesNamedDistinctionSide,
  isExplicitClarificationOrDistinctionAsk,
  isInsufficientAcknowledgement,
} from "@/lib/wisewave-m2-02-response-sufficiency";

export const CLASS4_CLARIFICATION_PRESENTATION_FLAG =
  "ENABLE_CLASS4_CLARIFICATION_PRESENTATION";
export const CLASS4_CLARIFICATION_PRESENTATION_MARKER =
  "class4_clarification_presentation_v1_local";

function hostedDeploymentBlocksExperiments(): boolean {
  const labels = [process.env.VERCEL_ENV, process.env.NEXT_PUBLIC_VERCEL_ENV]
    .map((value) => (value || "").trim().toLowerCase())
    .filter((value) => value.length > 0);
  if (labels.some((label) => label === "preview" || label === "production")) return true;
  if (process.env.VERCEL === "1" && !labels.includes("development")) return true;
  return false;
}

/** Exact "true" only. Always off on Hosted Preview and Production. */
export function isClass4ClarificationPresentationEnabled(): boolean {
  if (process.env[CLASS4_CLARIFICATION_PRESENTATION_FLAG] !== "true") return false;
  if (hostedDeploymentBlocksExperiments()) return false;
  return true;
}

export type Class4ClarificationTrace = {
  marker: typeof CLASS4_CLARIFICATION_PRESENTATION_MARKER;
  applied: boolean;
  reason:
    | "promoted_m202_unit"
    | "no_m202_unit_qualified"
    | "residual_public_insuff_required"
    | "not_entered";
};

function notEnteredTrace(): Class4ClarificationTrace {
  return {
    marker: CLASS4_CLARIFICATION_PRESENTATION_MARKER,
    applied: false,
    reason: "not_entered",
  };
}

/**
 * Branch-D-only emptiness screen. Does not change public isInsufficientAcknowledgement.
 * Must not independently authorize promotion (Founder / Tree).
 */
export function isClarificationScopedEmptyReceive(first: string, userText: string): boolean {
  if (isInsufficientAcknowledgement(first, userText)) return true;
  const trimmed = (first || "").trim();
  if (!trimmed || trimmed.length > 80) return false;
  if (replyHasEnterableQuestion(trimmed)) return false;
  if (countCarriedUserContentBigrams(userText, trimmed) >= 2) return false;
  if (firstSentencePreservesNamedDistinctionSide(userText, trimmed)) return false;
  return countCarriedUserContentBigrams(userText, trimmed) === 0;
}

export type Class4BranchDEvaluation = {
  /** Caller should return `text` and stop Branch D / sentence-2 fallthrough. */
  settle: boolean;
  text: string;
  trace: Class4ClarificationTrace | null;
};

/**
 * Branch D entry + settle decision. Promotion body is injected so route keeps
 * groundedLaterEnglishUnit (public insuff + M2-02 fidelity unchanged).
 */
export function evaluateClass4ClarificationBranchD(args: {
  enabled: boolean;
  first: string;
  userText: string;
  previousUserText?: string;
  briefNoncommittalTurn?: boolean;
  isWeakSignal: boolean;
  /** groundedLaterEnglishUnit({ requireM202Fidelity: true }) */
  tryPromote: () => string | null;
}): Class4BranchDEvaluation {
  const clarifyAsk = isExplicitClarificationOrDistinctionAsk(args.userText);
  const publicEmpty = isInsufficientAcknowledgement(args.first, args.userText);
  const priorUser = !!args.previousUserText?.trim();
  const marker = CLASS4_CLARIFICATION_PRESENTATION_MARKER;

  const baseOk =
    !args.isWeakSignal &&
    !args.briefNoncommittalTurn &&
    clarifyAsk &&
    publicEmpty;

  // Flag OFF: exact historical gate (prior user required).
  if (!args.enabled) {
    if (!priorUser || !baseOk) {
      return { settle: false, text: args.first, trace: null };
    }
    const promoted = args.tryPromote();
    return {
      settle: true,
      text: promoted ?? args.first,
      trace: null,
    };
  }

  // Flag ON: prior user not required; promotion still requires publicEmpty (selector contract).
  if (baseOk) {
    const promoted = args.tryPromote();
    if (promoted) {
      return {
        settle: true,
        text: promoted,
        trace: {
          marker,
          applied: true,
          reason: "promoted_m202_unit",
        },
      };
    }
    return {
      settle: true,
      text: args.first,
      trace: {
        marker,
        applied: false,
        reason: "no_m202_unit_qualified",
      },
    };
  }

  // Scoped empty without public insuff → residual only; do not settle (fall through).
  if (
    !args.isWeakSignal &&
    !args.briefNoncommittalTurn &&
    clarifyAsk &&
    isClarificationScopedEmptyReceive(args.first, args.userText) &&
    !publicEmpty
  ) {
    return {
      settle: false,
      text: args.first,
      trace: {
        marker,
        applied: false,
        reason: "residual_public_insuff_required",
      },
    };
  }

  // BR-B1: flag ON always emits a trace; visible path unchanged (settle false).
  return {
    settle: false,
    text: args.first,
    trace: args.enabled ? notEnteredTrace() : null,
  };
}
