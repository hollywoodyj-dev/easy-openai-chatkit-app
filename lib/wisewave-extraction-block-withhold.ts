/**
 * Extraction-block experiments — LOCAL SWITCHES, DEFAULT OFF.
 *
 * Founder Phase 2 (2026-12-01): withhold the whole "Latest reflection state" block.
 * Founder Phase 3 (2026-12-01): topic-identifier only (trigger_label line).
 *
 * Both require exact env value "true". Both are off on Hosted Preview and Production.
 * If more than one mode is requested at once, fail closed to the existing baseline
 * (full block as the route built it). Neither mode changes extraction, storage,
 * safety, or reply selectors.
 *
 * Trace fields hold no label text — only mode, eligibility, and lengths.
 */

export const EXTRACTION_BLOCK_WITHHOLD_MARKER = "extraction_block_withhold_v1_local";
export const EXTRACTION_BLOCK_TOPIC_ONLY_MARKER = "extraction_block_topic_only_v1_local";

export type ExtractionBlockExperimentMode =
  | "baseline"
  | "withhold"
  | "topic_only"
  | "conflict_fail_closed";

function hostedDeploymentBlocksExperiments(): boolean {
  const labels = [process.env.VERCEL_ENV, process.env.NEXT_PUBLIC_VERCEL_ENV]
    .map((value) => (value || "").trim().toLowerCase())
    .filter((value) => value.length > 0);
  if (labels.some((label) => label === "preview" || label === "production")) return true;
  if (process.env.VERCEL === "1" && !labels.includes("development")) return true;
  return false;
}

function rawFlagExactTrue(name: string): boolean {
  return process.env[name] === "true";
}

/** True only when withhold is the sole active experiment mode. */
export function isExtractionBlockWithholdEnabled(): boolean {
  return resolveExtractionBlockExperimentMode() === "withhold";
}

/** True only when topic-only is the sole active experiment mode. */
export function isExtractionBlockTopicOnlyEnabled(): boolean {
  return resolveExtractionBlockExperimentMode() === "topic_only";
}

/** Resolve which experiment (if any) is active. Conflict → baseline. */
export function resolveExtractionBlockExperimentMode(): ExtractionBlockExperimentMode {
  if (hostedDeploymentBlocksExperiments()) return "baseline";
  const withhold = rawFlagExactTrue("ENABLE_EXTRACTION_BLOCK_WITHHOLD");
  const topicOnly = rawFlagExactTrue("ENABLE_EXTRACTION_BLOCK_TOPIC_ONLY");
  if (withhold && topicOnly) return "conflict_fail_closed";
  if (withhold) return "withhold";
  if (topicOnly) return "topic_only";
  return "baseline";
}

export type ExtractionBlockExperimentTrace = {
  marker: typeof EXTRACTION_BLOCK_WITHHOLD_MARKER | typeof EXTRACTION_BLOCK_TOPIC_ONLY_MARKER | "extraction_block_experiment_conflict_v1_local";
  mode: ExtractionBlockExperimentMode;
  /** The route would have added a full block on this turn. */
  block_eligible: boolean;
  /** Whether any reflection-state block is in the main model's prompt. */
  block_in_prompt: boolean;
  /** Length of the block the route built (full). Count only. */
  block_chars_built: number;
  /** Length of the block actually sent. Count only. */
  block_chars_in_prompt: number;
};

/** @deprecated Use ExtractionBlockExperimentTrace. Kept for Phase 2 test compatibility. */
export type ExtractionBlockWithholdTrace = ExtractionBlockExperimentTrace;

const TOPIC_ONLY_RE =
  /^\n\nLatest reflection state \(for this user message\):\n- trigger_label: ([^\n]+)$/;

/**
 * Build the topic-identifier-only block from the full block the route built.
 * Returns "" when the built block is empty or has no trigger_label line.
 * Omits emotion, interpretation, regulation, choice, and insight_candidate.
 */
export function topicOnlyBlockFromBuilt(builtBlock: string): string {
  if (!builtBlock) return "";
  const match = builtBlock.match(
    /\n\nLatest reflection state \(for this user message\):\n- trigger_label: ([^\n]*)/
  );
  if (!match) return "";
  const trigger = match[1] ?? "";
  return `\n\nLatest reflection state (for this user message):\n- trigger_label: ${trigger}`;
}

export function isTopicOnlyBlock(block: string): boolean {
  return TOPIC_ONLY_RE.test(block);
}

/**
 * Takes the full block the route built (or "") and returns the block to put in
 * the prompt. Trace is null while both switches are off (baseline, no conflict).
 */
export function applyExtractionBlockWithhold(builtBlock: string): {
  block: string;
  trace: ExtractionBlockExperimentTrace | null;
} {
  const mode = resolveExtractionBlockExperimentMode();
  if (mode === "baseline") return { block: builtBlock, trace: null };

  if (mode === "conflict_fail_closed") {
    return {
      block: builtBlock,
      trace: {
        marker: "extraction_block_experiment_conflict_v1_local",
        mode,
        block_eligible: builtBlock.length > 0,
        block_in_prompt: builtBlock.length > 0,
        block_chars_built: builtBlock.length,
        block_chars_in_prompt: builtBlock.length,
      },
    };
  }

  if (mode === "withhold") {
    return {
      block: "",
      trace: {
        marker: EXTRACTION_BLOCK_WITHHOLD_MARKER,
        mode,
        block_eligible: builtBlock.length > 0,
        block_in_prompt: false,
        block_chars_built: builtBlock.length,
        block_chars_in_prompt: 0,
      },
    };
  }

  // topic_only
  const topic = topicOnlyBlockFromBuilt(builtBlock);
  return {
    block: topic,
    trace: {
      marker: EXTRACTION_BLOCK_TOPIC_ONLY_MARKER,
      mode,
      block_eligible: builtBlock.length > 0,
      block_in_prompt: topic.length > 0,
      block_chars_built: builtBlock.length,
      block_chars_in_prompt: topic.length,
    },
  };
}

/** True when any experiment debug field should be emitted (including conflict). */
export function shouldEmitExtractionBlockExperimentTrace(): boolean {
  const mode = resolveExtractionBlockExperimentMode();
  return mode !== "baseline";
}
