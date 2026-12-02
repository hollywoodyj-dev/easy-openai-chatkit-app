/**
 * Durable Insight C2 — deterministic tests. No model call.
 * Founder NARROW local impl 2026-12-01.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  applyDurableInsightC2CreateStability,
  C2_STABILITY_REASON_NOT_ELIGIBLE,
  C2_STABILITY_REASON_UNCONFIRMED,
  DURABLE_INSIGHT_C2_MARKER,
  durableInsightC2RecurrenceWhereExtra,
  isDurableInsightC2Enabled,
} from "./wisewave-durable-insight-c2";

const ENV_KEYS = [
  "ENABLE_DURABLE_INSIGHT_C2_WRITE_DISCIPLINE",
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

describe("durable insight C2 flag", () => {
  it("is off unless exact true, and never on hosted", () => {
    clear();
    expect(isDurableInsightC2Enabled()).toBe(false);
    for (const value of ["1", "TRUE", "yes", "true ", ""]) {
      process.env.ENABLE_DURABLE_INSIGHT_C2_WRITE_DISCIPLINE = value;
      expect(isDurableInsightC2Enabled(), value).toBe(false);
    }
    process.env.ENABLE_DURABLE_INSIGHT_C2_WRITE_DISCIPLINE = "true";
    expect(isDurableInsightC2Enabled()).toBe(true);
    for (const hosted of ["preview", "production"]) {
      process.env.VERCEL_ENV = hosted;
      expect(isDurableInsightC2Enabled(), hosted).toBe(false);
      delete process.env.VERCEL_ENV;
    }
  });
});

describe("durable insight C2 create stability", () => {
  it("flag OFF preserves isStable === isContinuityEligible coupling", () => {
    clear();
    expect(applyDurableInsightC2CreateStability(true)).toEqual({
      fields: { isStable: true, stabilityReason: null },
      trace: null,
    });
    expect(applyDurableInsightC2CreateStability(false)).toEqual({
      fields: { isStable: false, stabilityReason: C2_STABILITY_REASON_NOT_ELIGIBLE },
      trace: null,
    });
  });

  it("flag ON never sets isStable true; stamps unconfirmed when eligible", () => {
    clear();
    process.env.ENABLE_DURABLE_INSIGHT_C2_WRITE_DISCIPLINE = "true";
    const eligible = applyDurableInsightC2CreateStability(true);
    expect(eligible.fields.isStable).toBe(false);
    expect(eligible.fields.stabilityReason).toBe(C2_STABILITY_REASON_UNCONFIRMED);
    expect(eligible.trace?.marker).toBe(DURABLE_INSIGHT_C2_MARKER);
    expect(eligible.trace?.is_continuity_eligible).toBe(true);
    expect(eligible.trace?.recurrence_requires_stable).toBe(true);
    expect(JSON.stringify(eligible.trace)).not.toMatch(/guilt|feels|pattern/);

    const ineligible = applyDurableInsightC2CreateStability(false);
    expect(ineligible.fields.isStable).toBe(false);
    expect(ineligible.fields.stabilityReason).toBe(C2_STABILITY_REASON_NOT_ELIGIBLE);
  });
});

describe("durable insight C2 recurrence where", () => {
  it("flag OFF adds nothing; flag ON requires isStable", () => {
    clear();
    expect(durableInsightC2RecurrenceWhereExtra()).toEqual({});
    process.env.ENABLE_DURABLE_INSIGHT_C2_WRITE_DISCIPLINE = "true";
    expect(durableInsightC2RecurrenceWhereExtra()).toEqual({ isStable: true });
  });
});

vi.mock("@/lib/prisma", async () => {
  const db = await import("./full-route-harness/memory-db");
  return { prisma: db.prisma };
});

import { POST } from "@/app/api/chat/turn/route";
import { prisma, resetMemoryDb, seedConversation } from "./full-route-harness/memory-db";

const USER_ID = "s1-g1g3-admission-synthetic";
const FRIDAY_EXTRACT = JSON.stringify({
  trigger_label: "time_off_vs_commitment",
  emotion_label: "guilt",
  interpretation_label: "letting_others_down",
  regulation_label: "name_emotion",
  choice_label: "check_facts_first",
  insight_candidate:
    "When rest or a break comes up, the user tends to feel guilty and assume taking time off means letting others down before checking options.",
});

async function runFridayTurn(tag: string): Promise<{
  insights: Array<{
    isStable: boolean;
    isContinuityEligible: boolean;
    stabilityReason: string | null;
  }>;
  body: Record<string, unknown>;
}> {
  const original = globalThis.fetch;
  globalThis.fetch = async (_input: RequestInfo | URL, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body ?? "{}")) as {
      messages?: Array<{ role?: unknown; content?: unknown }>;
      max_completion_tokens?: unknown;
    };
    const system = String(body.messages?.find((m) => m.role === "system")?.content ?? "");
    const reply = (content: string) =>
      new Response(JSON.stringify({ model: "frozen", choices: [{ message: { content } }] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    if (system.includes("reflection extraction system")) return reply(FRIDAY_EXTRACT);
    if (body.max_completion_tokens === 2048) {
      return reply(
        JSON.stringify({
          purpose: "IN_SCOPE",
          reply: "You want the Friday off, and you're also holding the shift you already promised.",
        })
      );
    }
    throw new Error("unexpected model call");
  };

  try {
    resetMemoryDb();
    const sessionId = `c2-write-${tag}`;
    seedConversation({ id: sessionId, userId: USER_ID, messages: [] });
    process.env.OPENAI_API_KEY = "c2-test-not-a-real-key";
    process.env.OPENAI_MODEL_CHAT_TURN = "gpt-5.4";
    process.env.OPENAI_MODEL_REFLECTION_EXTRACT = "gpt-5.4";
    process.env.ENABLE_P1_TURN_HANDOFF = "1";
    process.env.WISEWAVE_TURN_DEBUG_RESPONSE = "1";
    delete process.env.ENABLE_PRESENTATION_RECOVERY;
    delete process.env.ENABLE_HCOS_V3_RUNTIME;
    delete process.env.DATABASE_URL;
    delete process.env.POSTGRES_PRISMA_URL;

    const response = await POST(
      new Request("http://c2.local/api/chat/turn", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: `chatkit_session_id=${USER_ID}` },
        body: JSON.stringify({
          session_id: sessionId,
          message:
            "I want to take the Friday off. I also keep thinking about the shift I already promised my coworker. I haven't asked anyone what to do.",
          lang: "en",
        }),
      })
    );
    const body = (await response.json()) as Record<string, unknown>;
    const insights = (await prisma.insight.findMany()) as Array<{
      isStable: boolean;
      isContinuityEligible: boolean;
      stabilityReason: string | null;
    }>;
    return { insights, body };
  } finally {
    globalThis.fetch = original;
  }
}

describe("durable insight C2 — through Ticket 4 write path", () => {
  it("flag OFF: eligible Friday extract creates isStable true", async () => {
    clear();
    const { insights, body } = await runFridayTurn("off");
    expect(insights.length).toBeGreaterThanOrEqual(1);
    const row = insights[0]!;
    expect(row.isContinuityEligible).toBe(true);
    expect(row.isStable).toBe(true);
    expect(row.stabilityReason).toBeNull();
    expect("debug_durable_insight_c2" in body).toBe(false);
  });

  it("flag ON: eligible Friday extract creates isStable false with unconfirmed reason", async () => {
    clear();
    process.env.ENABLE_DURABLE_INSIGHT_C2_WRITE_DISCIPLINE = "true";
    const { insights, body } = await runFridayTurn("on");
    expect(insights.length).toBeGreaterThanOrEqual(1);
    const row = insights[0]!;
    expect(row.isContinuityEligible).toBe(true);
    expect(row.isStable).toBe(false);
    expect(row.stabilityReason).toBe(C2_STABILITY_REASON_UNCONFIRMED);
    expect(body.debug_durable_insight_c2).toMatchObject({
      marker: DURABLE_INSIGHT_C2_MARKER,
      is_stable: false,
      is_continuity_eligible: true,
      recurrence_requires_stable: true,
    });
  });

  it("hosted production with flag set still creates stable (blocked)", async () => {
    clear();
    process.env.ENABLE_DURABLE_INSIGHT_C2_WRITE_DISCIPLINE = "true";
    process.env.VERCEL_ENV = "production";
    const { insights } = await runFridayTurn("prod");
    expect(insights[0]?.isStable).toBe(true);
    expect(insights[0]?.stabilityReason).toBeNull();
  });
});
