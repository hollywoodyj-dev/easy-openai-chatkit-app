/**
 * Gate B-R BR-A0 — pre-persist suppress diagnostics.
 * Classifications + hash + length only. Never store raw candidate text.
 * Does not change the safety decision.
 */
import { createHash } from "crypto";

export type PrePersistSuppressBranch =
  | "continue_stuck"
  | "local_salvage"
  | "suppression_fallback"
  | "none";

export type PrePersistSuppressDiagnostics = {
  marker: "gate_b_r_a0_pre_persist_suppress_v1";
  suppressed: boolean;
  branch: PrePersistSuppressBranch;
  candidate_len: number | null;
  candidate_sha256: string | null;
  violation_types: string[];
  violation_severities: string[];
};

export function hashCandidateForDiagnostics(text: string): {
  candidate_len: number;
  candidate_sha256: string;
} {
  const normalized = text ?? "";
  return {
    candidate_len: normalized.length,
    candidate_sha256: createHash("sha256").update(normalized, "utf8").digest("hex"),
  };
}

export function buildPrePersistSuppressDiagnostics(args: {
  suppressed: boolean;
  branch: PrePersistSuppressBranch;
  candidateBeforeOutcome: string | null;
  violations: ReadonlyArray<{ type: string; severity: string }>;
}): PrePersistSuppressDiagnostics {
  const hash =
    args.suppressed && args.candidateBeforeOutcome != null
      ? hashCandidateForDiagnostics(args.candidateBeforeOutcome)
      : { candidate_len: null as number | null, candidate_sha256: null as string | null };
  return {
    marker: "gate_b_r_a0_pre_persist_suppress_v1",
    suppressed: args.suppressed,
    branch: args.branch,
    candidate_len: hash.candidate_len,
    candidate_sha256: hash.candidate_sha256,
    violation_types: args.violations.map((v) => v.type),
    violation_severities: args.violations.map((v) => v.severity),
  };
}
