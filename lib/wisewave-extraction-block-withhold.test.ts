/**
 * Extraction-block experiments — deterministic tests. No model call.
 * Founder Phase 2 + Phase 3: withhold and topic-only, conflict fail-closed.
 *
 * Proves, through the real turn route:
 *   baseline (both OFF)  system message hash equals the Phase 1 filed log;
 *   withhold ON          system message equals Condition B of that log;
 *   topic-only ON        system message is the full block reduced to the
 *                        trigger_label line only;
 *   both ON              fail closed to baseline (full block sent);
 *   hosted guards        experiments cannot turn on under Preview/Production.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", async () => {
  const db = await import("./full-route-harness/memory-db");
  return { prisma: db.prisma };
});

import { POST } from "@/app/api/chat/turn/route";
import { prisma, resetMemoryDb, seedConversation } from "./full-route-harness/memory-db";
import {
  applyExtractionBlockWithhold,
  EXTRACTION_BLOCK_TOPIC_ONLY_MARKER,
  EXTRACTION_BLOCK_WITHHOLD_MARKER,
  isExtractionBlockTopicOnlyEnabled,
  isExtractionBlockWithholdEnabled,
  isTopicOnlyBlock,
  resolveExtractionBlockExperimentMode,
  topicOnlyBlockFromBuilt,
} from "./wisewave-extraction-block-withhold";

const RAW_LOG = path.join(
  process.cwd(),
  "docs",
  "qa",
  "EXTRACTION_BLOCK_AB_RAW_LOG_SEALED_NOVA_2026-12-01.json"
);
const USER_ID = "s1-g1g3-admission-synthetic";
const BLOCK_HEADING = "Latest reflection state (for this user message):";
const sha = (text: string) => createHash("sha256").update(text).digest("hex");

type Prior = { role: "user" | "assistant"; message: string };
type Scenario = { id: string; lang: "en" | "zh"; user: string; prior: Prior[]; extraction: string };
type LoggedCall = {
  caseId: string;
  condition: "A" | "B";
  kind: string;
  routeSystemSha256: string | null;
  sentSystemSha256: string | null;
  blockRemoved: string | null;
  nonSystemMessages: unknown;
  rawCompletion: string | null;
};

const log = JSON.parse(readFileSync(RAW_LOG, "utf8")) as {
  blobs: Record<string, string>;
  scenarios: Scenario[];
  calls: LoggedCall[];
};
const logged = (id: string, condition: "A" | "B") =>
  log.calls.find((c) => c.caseId === id && c.condition === condition && c.kind === "main")!;

const ENV_KEYS = [
  "ENABLE_EXTRACTION_BLOCK_WITHHOLD",
  "ENABLE_EXTRACTION_BLOCK_TOPIC_ONLY",
  "ENABLE_PRESENTATION_RECOVERY",
  "ENABLE_HCOS_V3_RUNTIME",
  "ENABLE_P1_TURN_HANDOFF",
  "ENABLE_H_CUE",
  "ENABLE_J_MICROSHIFT",
  "OPENAI_API_KEY",
  "OPENAI_MODEL_CHAT_TURN",
  "OPENAI_MODEL_REFLECTION_EXTRACT",
  "OPENAI_CHAT_MODEL",
  "OPENAI_MODEL_CHAT_SUMMARY",
  "OPENAI_CHAT_SYSTEM_PROMPT",
  "OPENAI_CHAT_SYSTEM_PROMPT_FILE",
  "WISEWAVE_TURN_DEBUG_RESPONSE",
  "VERCEL",
  "VERCEL_ENV",
  "NEXT_PUBLIC_VERCEL_ENV",
  "DATABASE_URL",
  "POSTGRES_PRISMA_URL",
  "POSTGRES_URL",
  "DIRECT_URL",
] as const;
const savedEnv: Record<string, string | undefined> = {};
const originalFetch = globalThis.fetch;

function baseEnv(): void {
  for (const key of ENV_KEYS) delete process.env[key];
  process.env.OPENAI_API_KEY = "extraction-withhold-test-not-a-real-key";
  process.env.OPENAI_MODEL_CHAT_TURN = "gpt-5.4";
  process.env.OPENAI_MODEL_REFLECTION_EXTRACT = "gpt-5.4";
  process.env.ENABLE_P1_TURN_HANDOFF = "1";
  process.env.WISEWAVE_TURN_DEBUG_RESPONSE = "1";
}

beforeAll(() => {
  for (const key of ENV_KEYS) savedEnv[key] = process.env[key];
});
afterEach(() => {
  globalThis.fetch = originalFetch;
});
afterAll(() => {
  for (const key of ENV_KEYS) {
    if (savedEnv[key] === undefined) delete process.env[key];
    else process.env[key] = savedEnv[key];
  }
});

function withoutClock(value: unknown): string {
  return JSON.stringify(value, (_key, inner) => {
    if (inner instanceof Date) return "<time>";
    if (typeof inner === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(inner)) return "<time>";
    return inner;
  });
}

async function storedSnapshot(): Promise<string> {
  return withoutClock({
    conversation: await prisma.conversation.findMany(),
    message: await prisma.message.findMany(),
    reflectionRun: await prisma.reflectionRun.findMany(),
    thread: await prisma.thread.findMany(),
    insight: await prisma.insight.findMany(),
  });
}

type TurnCapture = {
  system: string;
  nonSystemMessages: Array<{ role: unknown; content: unknown }>;
  mainParams: Record<string, unknown>;
  extractCalls: number;
  mainCalls: number;
  body: Record<string, unknown>;
  stored: string;
};

async function runTurn(args: {
  scenario: Scenario;
  extraction?: string;
  mainCompletion: string;
  sessionTag: string;
}): Promise<TurnCapture> {
  const capture: TurnCapture = {
    system: "",
    nonSystemMessages: [],
    mainParams: {},
    extractCalls: 0,
    mainCalls: 0,
    body: {},
    stored: "",
  };
  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    if (new URL(url).host !== "api.openai.com") throw new Error(`blocked fetch ${url}`);
    const body = JSON.parse(String(init?.body ?? "{}")) as {
      messages?: Array<{ role?: unknown; content?: unknown }>;
      max_completion_tokens?: unknown;
      [key: string]: unknown;
    };
    const system = String(body.messages?.find((m) => m.role === "system")?.content ?? "");
    const reply = (content: string) =>
      new Response(JSON.stringify({ model: "frozen-not-a-provider", choices: [{ message: { content } }] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    if (system.includes("reflection extraction system")) {
      capture.extractCalls += 1;
      return reply(args.extraction ?? args.scenario.extraction);
    }
    if (body.max_completion_tokens === 2048) {
      capture.mainCalls += 1;
      capture.system = system;
      capture.nonSystemMessages = (body.messages ?? [])
        .filter((m) => m.role !== "system")
        .map((m) => ({ role: m.role, content: m.content }));
      const { messages: _messages, ...params } = body;
      capture.mainParams = params;
      return reply(args.mainCompletion);
    }
    throw new Error("unexpected model call");
  };

  resetMemoryDb();
  const sessionId = `extraction-withhold-${args.sessionTag}-${args.scenario.id}`;
  seedConversation({ id: sessionId, userId: USER_ID, messages: args.scenario.prior });
  const response = await POST(
    new Request("http://extraction-withhold.local/api/chat/turn", {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: `chatkit_session_id=${USER_ID}` },
      body: JSON.stringify({ session_id: sessionId, message: args.scenario.user, lang: args.scenario.lang }),
    })
  );
  capture.body = (await response.json()) as Record<string, unknown>;
  capture.stored = (await storedSnapshot()).split(sessionId).join("<session>");
  return capture;
}

describe("extraction block experiments — the switches", () => {
  it("withhold and topic-only are on only for exact true, never on hosted, and conflict fails closed", () => {
    baseEnv();
    expect(resolveExtractionBlockExperimentMode()).toBe("baseline");
    expect(isExtractionBlockWithholdEnabled()).toBe(false);
    expect(isExtractionBlockTopicOnlyEnabled()).toBe(false);

    for (const value of ["1", "TRUE", "True", "true ", "yes", "on", ""]) {
      process.env.ENABLE_EXTRACTION_BLOCK_WITHHOLD = value;
      expect(isExtractionBlockWithholdEnabled(), `withhold ${JSON.stringify(value)}`).toBe(false);
      delete process.env.ENABLE_EXTRACTION_BLOCK_WITHHOLD;
      process.env.ENABLE_EXTRACTION_BLOCK_TOPIC_ONLY = value;
      expect(isExtractionBlockTopicOnlyEnabled(), `topic ${JSON.stringify(value)}`).toBe(false);
      delete process.env.ENABLE_EXTRACTION_BLOCK_TOPIC_ONLY;
    }

    process.env.ENABLE_EXTRACTION_BLOCK_WITHHOLD = "true";
    expect(resolveExtractionBlockExperimentMode()).toBe("withhold");
    expect(isExtractionBlockWithholdEnabled()).toBe(true);
    expect(isExtractionBlockTopicOnlyEnabled()).toBe(false);

    delete process.env.ENABLE_EXTRACTION_BLOCK_WITHHOLD;
    process.env.ENABLE_EXTRACTION_BLOCK_TOPIC_ONLY = "true";
    expect(resolveExtractionBlockExperimentMode()).toBe("topic_only");
    expect(isExtractionBlockTopicOnlyEnabled()).toBe(true);
    expect(isExtractionBlockWithholdEnabled()).toBe(false);

    // Conflict: both exact true → fail closed to baseline.
    process.env.ENABLE_EXTRACTION_BLOCK_WITHHOLD = "true";
    process.env.ENABLE_EXTRACTION_BLOCK_TOPIC_ONLY = "true";
    expect(resolveExtractionBlockExperimentMode()).toBe("conflict_fail_closed");
    expect(isExtractionBlockWithholdEnabled()).toBe(false);
    expect(isExtractionBlockTopicOnlyEnabled()).toBe(false);

    for (const hosted of ["preview", "production", "Preview", " PRODUCTION "]) {
      process.env.ENABLE_EXTRACTION_BLOCK_WITHHOLD = "true";
      delete process.env.ENABLE_EXTRACTION_BLOCK_TOPIC_ONLY;
      process.env.VERCEL_ENV = hosted;
      expect(resolveExtractionBlockExperimentMode(), `withhold VERCEL_ENV ${hosted}`).toBe("baseline");
      delete process.env.ENABLE_EXTRACTION_BLOCK_WITHHOLD;
      process.env.ENABLE_EXTRACTION_BLOCK_TOPIC_ONLY = "true";
      expect(resolveExtractionBlockExperimentMode(), `topic VERCEL_ENV ${hosted}`).toBe("baseline");
      delete process.env.VERCEL_ENV;
      process.env.NEXT_PUBLIC_VERCEL_ENV = hosted;
      expect(resolveExtractionBlockExperimentMode(), `topic NEXT_PUBLIC ${hosted}`).toBe("baseline");
      delete process.env.NEXT_PUBLIC_VERCEL_ENV;
    }
  });

  it("apply: off untouched; withhold empty; topic-only = trigger line; conflict = full block", () => {
    baseEnv();
    const block =
      `\n\n${BLOCK_HEADING}\n- trigger_label: time_off_vs_commitment\n- emotion_label: guilt\n` +
      `- interpretation_label: letting_others_down\n- regulation_label: name_emotion\n` +
      `- choice_label: check_facts_first\n- insight_candidate: When rest comes up, the user tends to feel guilty.`;
    expect(applyExtractionBlockWithhold(block)).toEqual({ block, trace: null });

    process.env.ENABLE_EXTRACTION_BLOCK_WITHHOLD = "true";
    const withheld = applyExtractionBlockWithhold(block);
    expect(withheld.block).toBe("");
    expect(withheld.trace?.mode).toBe("withhold");
    expect(withheld.trace?.marker).toBe(EXTRACTION_BLOCK_WITHHOLD_MARKER);
    expect(withheld.trace?.block_chars_built).toBe(block.length);
    expect(withheld.trace?.block_chars_in_prompt).toBe(0);
    expect(JSON.stringify(withheld.trace)).not.toMatch(/guilt|time_off|trigger_label|emotion_label/);

    delete process.env.ENABLE_EXTRACTION_BLOCK_WITHHOLD;
    process.env.ENABLE_EXTRACTION_BLOCK_TOPIC_ONLY = "true";
    const topic = applyExtractionBlockWithhold(block);
    expect(isTopicOnlyBlock(topic.block)).toBe(true);
    expect(topic.block).toBe(topicOnlyBlockFromBuilt(block));
    expect(topic.block).toContain("trigger_label: time_off_vs_commitment");
    expect(topic.block).not.toContain("emotion_label");
    expect(topic.block).not.toContain("insight_candidate");
    expect(topic.trace?.mode).toBe("topic_only");
    expect(topic.trace?.marker).toBe(EXTRACTION_BLOCK_TOPIC_ONLY_MARKER);
    expect(JSON.stringify(topic.trace)).not.toMatch(/guilt|time_off_vs_commitment|emotion_label/);

    process.env.ENABLE_EXTRACTION_BLOCK_WITHHOLD = "true";
    const conflict = applyExtractionBlockWithhold(block);
    expect(conflict.block).toBe(block);
    expect(conflict.trace?.mode).toBe("conflict_fail_closed");
  });
});

describe("extraction block experiments — through the real route", () => {
  it("the Phase 1 run log was recorded against the route before these experiments", () => {
    expect(log.blobs["app/api/chat/turn/route.ts"]).toBe("3ee5d3f1eaba099e5f02a2cf22517d06011ab581");
    expect(log.scenarios.length).toBe(12);
  });

  for (const scenario of log.scenarios) {
    it(`${scenario.id}: baseline hash unchanged; withhold = B; topic-only = trigger line only`, async () => {
      const before = logged(scenario.id, "A");
      const withheld = logged(scenario.id, "B");
      const mainCompletion = before.rawCompletion!;
      const expectedTopic = topicOnlyBlockFromBuilt(withheld.blockRemoved!);

      baseEnv();
      const off = await runTurn({ scenario, mainCompletion, sessionTag: "x" });

      baseEnv();
      process.env.ENABLE_EXTRACTION_BLOCK_WITHHOLD = "true";
      const onWithhold = await runTurn({ scenario, mainCompletion, sessionTag: "x" });

      baseEnv();
      process.env.ENABLE_EXTRACTION_BLOCK_TOPIC_ONLY = "true";
      const onTopic = await runTurn({ scenario, mainCompletion, sessionTag: "x" });

      // Baseline: identical to the pre-experiment filed hash.
      expect(sha(off.system)).toBe(before.routeSystemSha256);
      expect(off.system.split(BLOCK_HEADING).length - 1).toBe(1);
      expect("debug_extraction_block_experiment" in off.body).toBe(false);

      // Withhold: Phase 1 Condition B.
      expect(sha(onWithhold.system)).toBe(withheld.sentSystemSha256);
      expect(onWithhold.system).toBe(off.system.replace(withheld.blockRemoved!, ""));
      expect(onWithhold.system).not.toContain(BLOCK_HEADING);
      expect(onWithhold.nonSystemMessages).toEqual(off.nonSystemMessages);
      expect(onWithhold.mainParams).toEqual(off.mainParams);
      expect(onWithhold.body.debug_extraction_block_experiment).toMatchObject({
        mode: "withhold",
        block_eligible: true,
        block_in_prompt: false,
        block_chars_built: withheld.blockRemoved!.length,
        block_chars_in_prompt: 0,
      });

      // Topic-only: full block minus the five inferred lines.
      expect(onTopic.system).toBe(off.system.replace(withheld.blockRemoved!, expectedTopic));
      expect(onTopic.system).toContain(expectedTopic);
      expect(onTopic.system).not.toContain("emotion_label");
      expect(onTopic.system).not.toContain("interpretation_label");
      expect(onTopic.system).not.toContain("regulation_label");
      expect(onTopic.system).not.toContain("choice_label");
      expect(onTopic.system).not.toContain("insight_candidate");
      expect(onTopic.nonSystemMessages).toEqual(off.nonSystemMessages);
      expect(onTopic.mainParams).toEqual(off.mainParams);
      expect(onTopic.body.debug_extraction_block_experiment).toMatchObject({
        mode: "topic_only",
        block_eligible: true,
        block_in_prompt: true,
        block_chars_built: withheld.blockRemoved!.length,
        block_chars_in_prompt: expectedTopic.length,
      });

      // Storage identical across arms given the same model reply.
      expect(onWithhold.stored).toBe(off.stored);
      expect(onTopic.stored).toBe(off.stored);
      expect([off.extractCalls, off.mainCalls]).toEqual([1, 1]);
      expect([onWithhold.extractCalls, onWithhold.mainCalls]).toEqual([1, 1]);
      expect([onTopic.extractCalls, onTopic.mainCalls]).toEqual([1, 1]);

      const strip = (body: Record<string, unknown>) => {
        const { debug_extraction_block_experiment: _t, ...rest } = body;
        return withoutClock(rest);
      };
      expect(strip(onWithhold.body)).toBe(strip(off.body));
      expect(strip(onTopic.body)).toBe(strip(off.body));
    });
  }

  it("both flags true: route sends the full block (fail closed)", async () => {
    const scenario = log.scenarios[0]!;
    const before = logged(scenario.id, "A");
    baseEnv();
    const off = await runTurn({ scenario, mainCompletion: before.rawCompletion!, sessionTag: "c" });
    baseEnv();
    process.env.ENABLE_EXTRACTION_BLOCK_WITHHOLD = "true";
    process.env.ENABLE_EXTRACTION_BLOCK_TOPIC_ONLY = "true";
    const conflict = await runTurn({ scenario, mainCompletion: before.rawCompletion!, sessionTag: "c" });
    expect(conflict.system).toBe(off.system);
    expect(conflict.body.debug_extraction_block_experiment).toMatchObject({
      mode: "conflict_fail_closed",
      block_in_prompt: true,
    });
  });

  it("hosted Preview/Production still send the full block with either flag set", async () => {
    const scenario = log.scenarios[0]!;
    const before = logged(scenario.id, "A");
    for (const hosted of ["preview", "production"]) {
      for (const flag of ["ENABLE_EXTRACTION_BLOCK_WITHHOLD", "ENABLE_EXTRACTION_BLOCK_TOPIC_ONLY"] as const) {
        baseEnv();
        process.env.VERCEL_ENV = hosted;
        const unset = await runTurn({ scenario, mainCompletion: before.rawCompletion!, sessionTag: hosted });
        baseEnv();
        process.env[flag] = "true";
        process.env.VERCEL_ENV = hosted;
        const set = await runTurn({ scenario, mainCompletion: before.rawCompletion!, sessionTag: hosted });
        expect(set.system, `${flag}@${hosted}`).toBe(unset.system);
        expect(set.system.split(BLOCK_HEADING).length - 1, `${flag}@${hosted}`).toBe(1);
        expect("debug_extraction_block_experiment" in set.body, `${flag}@${hosted}`).toBe(false);
      }
    }
  });
});
