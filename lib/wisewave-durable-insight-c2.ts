/**
 * Durable Insight C2 write-path evidence discipline — LOCAL SWITCH, DEFAULT OFF.
 * Founder C2 NARROW local implementation 2026-12-01 + Tree NARROW
 * (docs/qa/DURABLE_INSIGHT_C1_C2_TREE_2026-12-01.md).
 *
 * When on:
 *   - Ticket 4 extraction creates never set isStable true.
 *   - If wording eligibility would have promoted stability, stamp
 *     stabilityReason = "c2_extraction_hypothesis_unconfirmed".
 *   - Milestone E recurrence substrate requires isStable true.
 *
 * No schema, history mutation, prompt, C1, M2-02, or skip-create changes.
 * Exact ENABLE_DURABLE_INSIGHT_C2_WRITE_DISCIPLINE=true. Hosted blocked.
 */

export const DURABLE_INSIGHT_C2_MARKER = "durable_insight_c2_write_discipline_v1_local";
export const C2_STABILITY_REASON_UNCONFIRMED = "c2_extraction_hypothesis_unconfirmed";
export const C2_STABILITY_REASON_NOT_ELIGIBLE = "not_continuity_eligible";

function hostedDeploymentBlocksExperiments(): boolean {
  const labels = [process.env.VERCEL_ENV, process.env.NEXT_PUBLIC_VERCEL_ENV]
    .map((value) => (value || "").trim().toLowerCase())
    .filter((value) => value.length > 0);
  if (labels.some((label) => label === "preview" || label === "production")) return true;
  if (process.env.VERCEL === "1" && !labels.includes("development")) return true;
  return false;
}

/** On only for exact "true". Always off on Hosted Preview and Production. */
export function isDurableInsightC2Enabled(): boolean {
  if (process.env.ENABLE_DURABLE_INSIGHT_C2_WRITE_DISCIPLINE !== "true") return false;
  if (hostedDeploymentBlocksExperiments()) return false;
  return true;
}

export type DurableInsightC2CreateFields = {
  isStable: boolean;
  stabilityReason: string | null;
};

export type DurableInsightC2Trace = {
  marker: typeof DURABLE_INSIGHT_C2_MARKER;
  /** Wording-shape eligibility (unchanged diagnostic). */
  is_continuity_eligible: boolean;
  /** Always false while C2 is on. */
  is_stable: boolean;
  stability_reason: string | null;
  /** Recurrence findMany must require isStable when C2 is on. */
  recurrence_requires_stable: boolean;
};

/**
 * Maps Ticket 4 eligibility to create fields.
 * Flag OFF preserves today's coupling: isStable === isContinuityEligible.
 */
export function applyDurableInsightC2CreateStability(
  isContinuityEligible: boolean
): { fields: DurableInsightC2CreateFields; trace: DurableInsightC2Trace | null } {
  if (!isDurableInsightC2Enabled()) {
    return {
      fields: {
        isStable: isContinuityEligible,
        stabilityReason: isContinuityEligible ? null : C2_STABILITY_REASON_NOT_ELIGIBLE,
      },
      trace: null,
    };
  }
  const fields: DurableInsightC2CreateFields = {
    isStable: false,
    stabilityReason: isContinuityEligible
      ? C2_STABILITY_REASON_UNCONFIRMED
      : C2_STABILITY_REASON_NOT_ELIGIBLE,
  };
  return {
    fields,
    trace: {
      marker: DURABLE_INSIGHT_C2_MARKER,
      is_continuity_eligible: isContinuityEligible,
      is_stable: false,
      stability_reason: fields.stabilityReason,
      recurrence_requires_stable: true,
    },
  };
}

/**
 * Extra Prisma where clause for Milestone E recurrence substrate.
 * Flag OFF → {} (unchanged). Flag ON → { isStable: true }.
 */
export function durableInsightC2RecurrenceWhereExtra(): { isStable?: true } {
  if (!isDurableInsightC2Enabled()) return {};
  return { isStable: true };
}
