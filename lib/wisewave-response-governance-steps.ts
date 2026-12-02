/**
 * Names for the response-governance steps that already run inside
 * `POST /api/chat/turn`. The names do not decide anything.
 * Absence of a name means that existing branch did not run.
 */
export const RESPONSE_GOVERNANCE_STEPS = [
  "practical_reflective_routing",
  "continue_stuck",
  "p1_eligibility",
  "candidate_safety",
  "suppression_fallback",
  "local_salvage",
  "relational_promise",
  "second_safety_eligibility",
  "crisis_replacement",
  "canonical_persist",
  "canonical_persist_failed",
  "final_emission",
] as const;

export type ResponseGovernanceStep = (typeof RESPONSE_GOVERNANCE_STEPS)[number];
