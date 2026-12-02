/**
 * Durable Insight C1 — deterministic tests. No model call.
 * Tree NARROW 2026-12-01: omit last_insight, pattern_surfacing, ordinary
 * reflection_state / continuity_insight, and continuity GET insight payload.
 */
import { afterEach, describe, expect, it } from "vitest";
import {
  applyDurableInsightC1ContinuityInsight,
  applyDurableInsightC1TurnSurfaces,
  DURABLE_INSIGHT_C1_MARKER,
  isDurableInsightC1Enabled,
} from "./wisewave-durable-insight-c1";

const ENV_KEYS = [
  "ENABLE_DURABLE_INSIGHT_C1_CONTAINMENT",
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

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
});

describe("durable insight C1 flag", () => {
  it("is off unless exact true, and never on hosted", () => {
    clear();
    expect(isDurableInsightC1Enabled()).toBe(false);
    for (const value of ["1", "TRUE", "yes", "true ", ""]) {
      process.env.ENABLE_DURABLE_INSIGHT_C1_CONTAINMENT = value;
      expect(isDurableInsightC1Enabled(), value).toBe(false);
    }
    process.env.ENABLE_DURABLE_INSIGHT_C1_CONTAINMENT = "true";
    expect(isDurableInsightC1Enabled()).toBe(true);
    for (const hosted of ["preview", "production"]) {
      process.env.VERCEL_ENV = hosted;
      expect(isDurableInsightC1Enabled(), hosted).toBe(false);
      delete process.env.VERCEL_ENV;
    }
  });
});

describe("durable insight C1 surfaces", () => {
  it("flag off leaves turn surfaces unchanged", () => {
    clear();
    const out = applyDurableInsightC1TurnSurfaces({
      lastInsight: "When you feels…",
      patternSurfacing: "familiar self-worth pressure",
      reflectionState: { emotion_label: "guilt" },
      continuityInsight: { corePattern: "x" },
    });
    expect(out.lastInsight).toBe("When you feels…");
    expect(out.patternSurfacing).toBe("familiar self-worth pressure");
    expect(out.includeReflectionState).toBe(true);
    expect(out.includeContinuityInsight).toBe(true);
    expect(out.trace).toBeNull();
  });

  it("flag on omits last_insight, pattern_surfacing, reflection_state, continuity_insight", () => {
    clear();
    process.env.ENABLE_DURABLE_INSIGHT_C1_CONTAINMENT = "true";
    const out = applyDurableInsightC1TurnSurfaces({
      lastInsight: "When you feels…",
      patternSurfacing: "familiar self-worth pressure",
      reflectionState: { emotion_label: "guilt" },
      continuityInsight: { corePattern: "hobbies invent" },
    });
    expect(out.lastInsight).toBeNull();
    expect(out.patternSurfacing).toBeNull();
    expect(out.includeReflectionState).toBe(false);
    expect(out.includeContinuityInsight).toBe(false);
    expect(out.trace?.marker).toBe(DURABLE_INSIGHT_C1_MARKER);
    expect(out.trace?.last_insight_omitted).toBe(true);
    expect(out.trace?.pattern_surfacing_omitted).toBe(true);
    expect(JSON.stringify(out.trace)).not.toMatch(/guilt|familiar|feels|hobbies/);
  });

  it("flag on continuity GET returns no insight payload", () => {
    clear();
    process.env.ENABLE_DURABLE_INSIGHT_C1_CONTAINMENT = "true";
    const out = applyDurableInsightC1ContinuityInsight({
      core_pattern: "EN line in ZH chat",
      continuity_text: "When you feels…",
    });
    expect(out.insight).toBeNull();
    expect(out.trace?.continuity_insight_payload_omitted).toBe(true);
  });
});
