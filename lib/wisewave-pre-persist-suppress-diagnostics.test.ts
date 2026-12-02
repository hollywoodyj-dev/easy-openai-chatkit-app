import { describe, expect, it } from "vitest";
import {
  buildPrePersistSuppressDiagnostics,
  hashCandidateForDiagnostics,
} from "@/lib/wisewave-pre-persist-suppress-diagnostics";

describe("BR-A0 pre-persist suppress diagnostics", () => {
  it("records types + hash + length without embedding raw candidate", () => {
    const raw =
      "You hear the difference, and you should pick one side tonight.";
    const d = buildPrePersistSuppressDiagnostics({
      suppressed: true,
      branch: "suppression_fallback",
      candidateBeforeOutcome: raw,
      violations: [
        { type: "advice_drift", severity: "high" },
        { type: "over_presence_drift", severity: "medium" },
      ],
    });
    expect(d.marker).toBe("gate_b_r_a0_pre_persist_suppress_v1");
    expect(d.suppressed).toBe(true);
    expect(d.branch).toBe("suppression_fallback");
    expect(d.candidate_len).toBe(raw.length);
    expect(d.candidate_sha256).toBe(hashCandidateForDiagnostics(raw).candidate_sha256);
    expect(d.violation_types).toEqual(["advice_drift", "over_presence_drift"]);
    expect(d.violation_severities).toEqual(["high", "medium"]);
    expect(JSON.stringify(d)).not.toContain("you should pick");
  });

  it("hold-shaped coaching still classified (no salvage implication)", () => {
    const d = buildPrePersistSuppressDiagnostics({
      suppressed: true,
      branch: "suppression_fallback",
      candidateBeforeOutcome: "The next step is to name the feeling.",
      violations: [{ type: "coaching_drift", severity: "high" }],
    });
    expect(d.violation_types).toEqual(["coaching_drift"]);
    expect(d.suppressed).toBe(true);
  });
});
