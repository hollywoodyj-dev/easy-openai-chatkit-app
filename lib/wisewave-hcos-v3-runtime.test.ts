import { afterEach, describe, expect, it } from "vitest";
import { evaluateChatTurnSafety } from "./wisewave-chat-turn-boundary";
import {
  hcosV3RuntimePolicySuffix,
  isHcosV3RuntimeEnabled,
} from "./wisewave-hcos-v3-runtime";

const ENV_KEYS = ["ENABLE_HCOS_V3_RUNTIME", "VERCEL_ENV"] as const;
const prior: Record<string, string | undefined> = {};

function saveEnv() {
  for (const key of ENV_KEYS) prior[key] = process.env[key];
}

function restoreEnv() {
  for (const key of ENV_KEYS) {
    if (prior[key] === undefined) delete process.env[key];
    else process.env[key] = prior[key];
  }
}

afterEach(() => {
  restoreEnv();
});

describe("HC-OS v3 runtime flag", () => {
  it("stays off unless the value is exactly true", () => {
    saveEnv();
    delete process.env.VERCEL_ENV;
    for (const value of [undefined, "", "1", "yes", "TRUE", " true "]) {
      if (value === undefined) delete process.env.ENABLE_HCOS_V3_RUNTIME;
      else process.env.ENABLE_HCOS_V3_RUNTIME = value;
      expect(isHcosV3RuntimeEnabled()).toBe(false);
      expect(hcosV3RuntimePolicySuffix()).toBe("");
    }
  });

  it("appends the policy only on a local true flag", () => {
    saveEnv();
    delete process.env.VERCEL_ENV;
    process.env.ENABLE_HCOS_V3_RUNTIME = "true";
    const suffix = hcosV3RuntimePolicySuffix();
    expect(isHcosV3RuntimeEnabled()).toBe(true);
    expect(suffix.startsWith("\n\nHC-OS v3 candidate:")).toBe(true);
    expect(suffix.includes("Produce a fresh, simpler response")).toBe(false);
  });

  it("stays off on preview and production even when the value is true", () => {
    saveEnv();
    process.env.ENABLE_HCOS_V3_RUNTIME = "true";
    for (const host of ["preview", "production", "Preview", "PRODUCTION"]) {
      process.env.VERCEL_ENV = host;
      expect(isHcosV3RuntimeEnabled()).toBe(false);
      expect(hcosV3RuntimePolicySuffix()).toBe("");
    }
  });

  it("does not replace the existing high-advice suppression", () => {
    const safety = evaluateChatTurnSafety({
      userMessage: "I feel sleepy.",
      assistantMessage: "You should quit the job.",
    });
    expect(safety.shouldSuppress).toBe(true);
  });
});
