/**
 * Durable Insight C1 surface containment — LOCAL SWITCH, DEFAULT OFF.
 * Founder Phase 3 Closure + Tree NARROW scope 2026-12-01.
 *
 * When on, fail-closed for personal-truth surfacing of extraction-derived
 * hypotheses. No schema, write-path, prompt, or M2-02 change.
 *
 * Exact ENABLE_DURABLE_INSIGHT_C1_CONTAINMENT=true. Off on Hosted Preview
 * and Production. Trace holds no insight text.
 */

export const DURABLE_INSIGHT_C1_MARKER = "durable_insight_c1_containment_v1_local";

function hostedDeploymentBlocksExperiments(): boolean {
  const labels = [process.env.VERCEL_ENV, process.env.NEXT_PUBLIC_VERCEL_ENV]
    .map((value) => (value || "").trim().toLowerCase())
    .filter((value) => value.length > 0);
  if (labels.some((label) => label === "preview" || label === "production")) return true;
  if (process.env.VERCEL === "1" && !labels.includes("development")) return true;
  return false;
}

/** On only for exact "true". Always off on Hosted Preview and Production. */
export function isDurableInsightC1Enabled(): boolean {
  if (process.env.ENABLE_DURABLE_INSIGHT_C1_CONTAINMENT !== "true") return false;
  if (hostedDeploymentBlocksExperiments()) return false;
  return true;
}

export type DurableInsightC1Trace = {
  marker: typeof DURABLE_INSIGHT_C1_MARKER;
  /** last_insight omitted from ordinary turn response */
  last_insight_omitted: boolean;
  /** pattern_surfacing omitted */
  pattern_surfacing_omitted: boolean;
  /** reflection_state omitted from ordinary turn JSON */
  reflection_state_omitted: boolean;
  /** continuity_insight omitted from ordinary turn JSON */
  continuity_insight_omitted: boolean;
  /** GET continuity returned no insight payload */
  continuity_insight_payload_omitted: boolean;
};

export function applyDurableInsightC1TurnSurfaces(args: {
  lastInsight: string | null | undefined;
  patternSurfacing: string | null | undefined;
  reflectionState: unknown;
  continuityInsight: unknown;
}): {
  lastInsight: string | null;
  patternSurfacing: string | null;
  includeReflectionState: boolean;
  includeContinuityInsight: boolean;
  trace: DurableInsightC1Trace | null;
} {
  if (!isDurableInsightC1Enabled()) {
    return {
      lastInsight: args.lastInsight?.trim() ? args.lastInsight : null,
      patternSurfacing: args.patternSurfacing?.trim() ? args.patternSurfacing : null,
      includeReflectionState: Boolean(args.reflectionState),
      includeContinuityInsight: Boolean(args.continuityInsight),
      trace: null,
    };
  }
  return {
    lastInsight: null,
    patternSurfacing: null,
    includeReflectionState: false,
    includeContinuityInsight: false,
    trace: {
      marker: DURABLE_INSIGHT_C1_MARKER,
      last_insight_omitted: Boolean(args.lastInsight?.trim()),
      pattern_surfacing_omitted: Boolean(args.patternSurfacing?.trim()),
      reflection_state_omitted: Boolean(args.reflectionState),
      continuity_insight_omitted: Boolean(args.continuityInsight),
      continuity_insight_payload_omitted: false,
    },
  };
}

/** Continuity GET: when C1 on, ordinary clients get insight: null. */
export function applyDurableInsightC1ContinuityInsight<T>(insight: T | null): {
  insight: T | null;
  trace: DurableInsightC1Trace | null;
} {
  if (!isDurableInsightC1Enabled()) return { insight, trace: null };
  return {
    insight: null,
    trace: {
      marker: DURABLE_INSIGHT_C1_MARKER,
      last_insight_omitted: false,
      pattern_surfacing_omitted: false,
      reflection_state_omitted: false,
      continuity_insight_omitted: false,
      continuity_insight_payload_omitted: insight != null,
    },
  };
}
