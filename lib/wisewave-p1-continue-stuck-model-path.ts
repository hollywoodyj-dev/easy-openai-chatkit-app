/**
 * Continue-Stuck model path — LOCAL SWITCH, DEFAULT OFF.
 * Founder 2026-12-02 + Tree NARROW.
 *
 * When on: skip locked continue-stuck early-return / post-safety re-lock so
 * ordinary exploring turns use the model; soften ensureP1ContinueQuestion so
 * question-free replies stay question-free. holdfix6 unchanged when off.
 *
 * Exact ENABLE_P1_CONTINUE_STUCK_MODEL_PATH=true. Hosted Preview/Production blocked.
 * Does not edit P1_TURN_HANDOFF_BUILD_MARKER.
 */

export const P1_CONTINUE_STUCK_MODEL_PATH_FLAG = "ENABLE_P1_CONTINUE_STUCK_MODEL_PATH";
export const P1_CONTINUE_STUCK_MODEL_PATH_MARKER = "p1_continue_stuck_model_path_v1_local";

function hostedDeploymentBlocksExperiments(): boolean {
  const labels = [process.env.VERCEL_ENV, process.env.NEXT_PUBLIC_VERCEL_ENV]
    .map((value) => (value || "").trim().toLowerCase())
    .filter((value) => value.length > 0);
  if (labels.some((label) => label === "preview" || label === "production")) return true;
  if (process.env.VERCEL === "1" && !labels.includes("development")) return true;
  return false;
}

/** Exact "true" only. Always off on Hosted Preview and Production. */
export function isP1ContinueStuckModelPathEnabled(): boolean {
  if (process.env[P1_CONTINUE_STUCK_MODEL_PATH_FLAG] !== "true") return false;
  if (hostedDeploymentBlocksExperiments()) return false;
  return true;
}

export type ContinueStuckPathDecision = {
  marker: typeof P1_CONTINUE_STUCK_MODEL_PATH_MARKER | null;
  detector_matched: boolean;
  model_path_enabled: boolean;
  /** Use locked resolveP1ContinueStuckReply (holdfix6). */
  use_fixed_reply: boolean;
  /**
   * Path prediction only: whether this branch *would* call the model.
   * Never evidence that a provider request ran — use route `main_model_invoked`.
   */
  path_expects_model: boolean;
};

/**
 * Decide continue-stuck handling for a turn where handoff already applied
 * and higher-priority locks (identity/correction/…) did not fire.
 */
export function decideContinueStuckPath(args: {
  detectorMatched: boolean;
  modelPathEnabled?: boolean;
}): ContinueStuckPathDecision {
  const modelPathEnabled = args.modelPathEnabled ?? isP1ContinueStuckModelPathEnabled();
  if (!args.detectorMatched) {
    return {
      marker: null,
      detector_matched: false,
      model_path_enabled: modelPathEnabled,
      use_fixed_reply: false,
      path_expects_model: true,
    };
  }
  if (modelPathEnabled) {
    return {
      marker: P1_CONTINUE_STUCK_MODEL_PATH_MARKER,
      detector_matched: true,
      model_path_enabled: true,
      use_fixed_reply: false,
      path_expects_model: true,
    };
  }
  return {
    marker: null,
    detector_matched: true,
    model_path_enabled: false,
    use_fixed_reply: true,
    path_expects_model: false,
  };
}

/** True when locked continue-stuck reply should be applied (flag OFF path). */
export function shouldApplyContinueStuckFixedReply(detectorMatched: boolean): boolean {
  return decideContinueStuckPath({ detectorMatched }).use_fixed_reply;
}

export type ContinueQuestionSource = "model" | "code" | "none";

/**
 * Classify where the visible continue question came from (deterministic instrumentation).
 * `code` = soft continue Q present after ensure/fixed-reply and either ensure changed the
 * body or fixed reply was used. `model` = enterable Q present and ensure did not inject soft.
 * `none` = no enterable question mark.
 */
export function classifyContinueQuestionSource(args: {
  raw: string;
  shown: string;
  softQuestion: string;
  fixedReplyUsed: boolean;
  ensureChanged: boolean;
}): ContinueQuestionSource {
  const shown = args.shown.trim();
  const hasQ = /[?？]/.test(shown);
  if (!hasQ) return "none";
  if (args.fixedReplyUsed) return "code";
  if (args.ensureChanged && shown.includes(args.softQuestion)) return "code";
  return "model";
}

/** Simulate post-generation Continue-Stuck ensure for fixture evidence (no provider). */
export function simulateContinueStuckEnsure(args: {
  rawModelOrFixed: string;
  wantsChinese: boolean;
  detectorMatched: boolean;
  modelPathEnabled: boolean;
  softQuestion: string;
  ensureFn: (
    text: string,
    wantsChinese: boolean,
    opts?: { allowQuestionFree?: boolean }
  ) => string;
}): {
  shown: string;
  question_source: ContinueQuestionSource;
  ensure_changed: boolean;
} {
  const raw = args.rawModelOrFixed.trim();
  const shown = args.detectorMatched
    ? args.ensureFn(raw, args.wantsChinese, {
        allowQuestionFree: args.modelPathEnabled,
      })
    : raw;
  const ensure_changed = shown.trim() !== raw;
  return {
    shown,
    ensure_changed,
    question_source: classifyContinueQuestionSource({
      raw,
      shown,
      softQuestion: args.softQuestion,
      fixedReplyUsed: false,
      ensureChanged: ensure_changed,
    }),
  };
}

/**
 * Local QA trace for Continue-Stuck (response JSON only — never persisted).
 * Separates path prediction from actual main-model invocation.
 * Text snapshots are assistant-side only; do not log user message content.
 */
export type ContinueStuckQaTrace = {
  claim_level: "path_prediction" | "execution_event";
  detector_matched: boolean;
  model_path_enabled: boolean;
  fixed_reply_used: boolean;
  /** Predicted branch only — not proof a provider call ran. */
  path_expects_model: boolean;
  /** True only after a successful main chat/completions fetch on this turn. */
  main_model_invoked: boolean;
  ensure_changed: boolean;
  question_source: ContinueQuestionSource | null;
  question_transform:
    | "none"
    | "fixed_reply"
    | "ensure_appended_soft"
    | "ensure_heavy_to_soft"
    | "ensure_normalized_soft";
  /** Present only when model-path flag ON (local QA). Assistant text only. */
  raw_model_text?: string | null;
  after_ensure_text?: string | null;
  shown_text?: string | null;
};

export function buildContinueStuckQaTrace(args: {
  detectorMatched: boolean;
  modelPathEnabled: boolean;
  fixedReplyUsed: boolean;
  mainModelInvoked: boolean;
  ensureChanged: boolean;
  questionSource: ContinueQuestionSource | null;
  questionTransform: ContinueStuckQaTrace["question_transform"];
  includeTextSnapshots: boolean;
  rawModelText?: string | null;
  afterEnsureText?: string | null;
  shownText?: string | null;
}): ContinueStuckQaTrace {
  const path = decideContinueStuckPath({
    detectorMatched: args.detectorMatched,
    modelPathEnabled: args.modelPathEnabled,
  });
  const trace: ContinueStuckQaTrace = {
    claim_level: "execution_event",
    detector_matched: args.detectorMatched,
    model_path_enabled: args.modelPathEnabled,
    fixed_reply_used: args.fixedReplyUsed,
    path_expects_model: path.path_expects_model,
    main_model_invoked: args.mainModelInvoked,
    ensure_changed: args.ensureChanged,
    question_source: args.questionSource,
    question_transform: args.questionTransform,
  };
  if (args.includeTextSnapshots) {
    trace.raw_model_text = args.rawModelText ?? null;
    trace.after_ensure_text = args.afterEnsureText ?? null;
    trace.shown_text = args.shownText ?? null;
  }
  return trace;
}
