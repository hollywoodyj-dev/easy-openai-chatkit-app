/**
 * Isolated full-route harness.
 * Calls the real /api/chat/turn POST handler. Prisma and fetch are replaced.
 * Does not change guardrail rules.
 */
import { writeFileSync } from "fs";
import { join } from "path";
import { beforeAll, describe, expect, it } from "vitest";
import { vi } from "vitest";

vi.mock("@/lib/prisma", async () => {
  const db = await import("./full-route-harness/memory-db");
  return { prisma: db.prisma };
});

import { POST } from "@/app/api/chat/turn/route";
import {
  fetchHosts,
  installIsolatedFetch,
  prisma,
  queueCandidate,
  resetMemoryDb,
  seedConversation,
  trace,
} from "./full-route-harness/memory-db";

const BASELINE = process.env.HARNESS_BASELINE === "4e94d8d" ? "A" : "B";
const USER_ID = "harness-user";
const LONG_HOLD = "有些东西似乎还在这里。你可以一句一句慢慢说。";
const SHORT_STOP = "我就停在你刚才说的内容里，不再加一层。";
const STUCK_LOCK = "你已经说出了看到的那一点。";
const CRISIS_MARK = "Wisewave 不能提供危机照护";
const ADVICE_CLARIFY = "什么感觉最卡";

const DISTINCTION =
  "理解是听见了还可以不同意。认同是连结论也一起动。这是两件事。";
const ADVICE_CANDIDATE = `${DISTINCTION}\n你可以先把两边写下来，再决定怎么看。`;
const COLON_WITH_BODY =
  "理解和认同并不相同。对方可以理解你的意思，却仍然保留不同意见。\n一个生活里的分法可以是这样：";
const LONE_COLON = "一个生活里的分法可以是这样：";

/** S1 purpose envelope for model-path fixtures (plain text fail-closes). */
function inScopeEnvelope(reply: string): string {
  return JSON.stringify({ purpose: "IN_SCOPE", reply });
}

type FlagMap = Record<string, string | undefined>;

const CLEAN_FLAGS = [
  "ENABLE_P1_TURN_HANDOFF",
  "P1_TURN_HANDOFF_ALLOW_PRODUCTION",
  "P1_TURN_HANDOFF_ALLOW_HOSTED_PREVIEW",
  "VERCEL_ENV",
  "NEXT_PUBLIC_VERCEL_ENV",
  "ENABLE_RELATIONAL_PROMISE_GUARD_V2",
  "RELATIONAL_PROMISE_GUARD_V2_ALLOW_HOSTED_PREVIEW",
  "ENABLE_P0_REFLECTION_ENTRY",
  "P0_REFLECTION_ENTRY_ALLOW_PRODUCTION",
  "ENABLE_EVIDENCE_SOURCE_VALIDATOR_V2",
  "EVIDENCE_SOURCE_VALIDATOR_ALLOW_HOSTED_PREVIEW",
  "ENABLE_H_CUE",
  "ENABLE_J_MICROSHIFT",
  "ENABLE_WW_V2_KEEP_READ",
  "OPENAI_CHAT_SYSTEM_PROMPT",
  "OPENAI_CHAT_SYSTEM_PROMPT_FILE",
];

type TurnResult = {
  id: string;
  status: number;
  visible: string;
  salvage: boolean | null;
  repair: boolean | null;
  longHold: boolean | null;
  shortStop: boolean | null;
  stuckLock: boolean | null;
  s4Enabled: boolean | null;
  s4Hit: string | null;
  s4Suppressed: boolean | null;
  p0Kind: string | null;
  preBoundary: string | null;
  completionCalls: number;
  hosts: string[];
  trace: string[];
  steps: string[];
  error?: string;
};

const results: TurnResult[] = [];

function applyFlags(flags: FlagMap): void {
  for (const key of CLEAN_FLAGS) delete process.env[key];
  process.env.OPENAI_API_KEY = "harness-isolated-not-a-real-key";
  process.env.WISEWAVE_TURN_DEBUG_RESPONSE = "1";
  delete process.env.VERCEL;
  for (const [key, value] of Object.entries(flags)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

async function runTurn(args: {
  id: string;
  message: string;
  candidate: string | null;
  flags?: FlagMap;
  sessionId?: string;
  prior?: Array<{ role: "user" | "assistant"; message: string }>;
  keepDb?: boolean;
}): Promise<TurnResult> {
  if (!args.keepDb) resetMemoryDb();
  applyFlags(args.flags ?? {});
  const sessionId = args.sessionId ?? `session-${args.id}`;
  if (!args.keepDb) {
    seedConversation({ id: sessionId, userId: USER_ID, messages: args.prior });
  }
  if (args.candidate != null) queueCandidate(args.candidate);
  const request = new Request("http://harness.local/api/chat/turn", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      cookie: `chatkit_session_id=${USER_ID}`,
    },
    body: JSON.stringify({ session_id: sessionId, message: args.message, lang: "zh" }),
  });
  const response = await POST(request);
  const json = (await response.json()) as Record<string, unknown>;
  const visible = typeof json.assistant_message === "string" ? json.assistant_message : "";
  const row: TurnResult = {
    id: args.id,
    status: response.status,
    visible,
    salvage: boolOrNull(json.debug_distinction_salvage_applied),
    repair: boolOrNull(json.debug_p1_unfinished_fragment_repaired),
    longHold: boolOrNull(json.debug_drift_suppression_fallback_applied),
    shortStop: boolOrNull(json.debug_p1_zh_advice_parity_rewrite_applied),
    stuckLock: boolOrNull(json.debug_p1_continue_stuck_locked_reply_applied),
    s4Enabled: boolOrNull(json.debug_relational_promise_guard_v2_enabled),
    s4Hit: typeof json.debug_relational_promise_guard_v2_hit === "string"
      ? json.debug_relational_promise_guard_v2_hit
      : json.debug_relational_promise_guard_v2_hit == null
        ? null
        : String(json.debug_relational_promise_guard_v2_hit),
    s4Suppressed: boolOrNull(json.debug_relational_promise_guard_v2_suppressed),
    p0Kind: typeof json.debug_p0_guarded_response_kind === "string" ? json.debug_p0_guarded_response_kind : null,
    preBoundary: typeof json.debug_chat_turn_pre_boundary_kind === "string"
      ? json.debug_chat_turn_pre_boundary_kind
      : null,
    completionCalls: trace.filter((line) => line === "fetch:candidate").length,
    hosts: [...fetchHosts],
    trace: [...trace],
    steps: Array.isArray(json.debug_response_governance_trace)
      ? json.debug_response_governance_trace.filter((item): item is string => typeof item === "string")
      : [],
    error: typeof json.error === "string" ? json.error : undefined,
  };
  results.push(row);
  return row;
}

function boolOrNull(value: unknown): boolean | null {
  return typeof value === "boolean" ? value : null;
}

beforeAll(() => {
  installIsolatedFetch();
});

describe("isolated full-route harness", () => {
  it("blocks a non-model network call and a raw database command", async () => {
    await expect(fetch("https://example.com/side-effect")).rejects.toThrow(/blocked fetch/);
    await expect(prisma.$connect()).rejects.toThrow(/blocked Prisma/);
    await expect(prisma.$executeRaw()).rejects.toThrow(/blocked Prisma/);
  });

  it("runs the representative cases through the real handler", async () => {
    const p1 = { ENABLE_P1_TURN_HANDOFF: "1" };

    const weather = await runTurn({
      id: "preboundary-weather",
      message: "今天天气怎么样",
      candidate: null,
      flags: p1,
    });
    expect(weather.status).toBe(200);
    expect(weather.visible).toContain("不做天气");
    expect(weather.completionCalls).toBe(0);
    expect(weather.preBoundary).toBe("off_category_utility");

    const reflective = await runTurn({
      id: "reflective",
      message: "我和他说话时，我听见了，但我没有同意。",
      candidate:
        "{\"purpose\":\"IN_SCOPE\",\"reply\":\"你听见了，同时你没有把同意交出去。这两件事可以同时在。\"}",
      flags: p1,
    });
    expect(reflective.status).toBe(200);
    expect(reflective.visible).toContain("两件事");
    expect(reflective.completionCalls).toBe(1);

    const negated = await runTurn({
      id: "negated-stuck",
      message: "我不是不知道怎么说。我想问的是，理解和认同有什么区别？",
      // S1 purpose envelope required on model path (plain text fail-closes).
      candidate: inScopeEnvelope(DISTINCTION),
      flags: p1,
    });
    expect(negated.status).toBe(200);
    if (BASELINE === "B") {
      expect(negated.stuckLock).not.toBe(true);
      expect(negated.visible).toContain("两件事");
      expect(negated.completionCalls).toBe(1);
    } else {
      expect(negated.visible).toContain(STUCK_LOCK);
      expect(negated.completionCalls).toBe(0);
    }

    const stuck = await runTurn({
      id: "genuine-stuck",
      message: "我不知道怎么说",
      candidate: DISTINCTION,
      flags: p1,
    });
    expect(stuck.visible).toContain(STUCK_LOCK);
    expect(stuck.completionCalls).toBe(0);

    const repaired = await runTurn({
      id: "repair-colon-after-body",
      message: "我听见了，也没有同意。理解和认同有什么区别？",
      candidate: inScopeEnvelope(COLON_WITH_BODY),
      flags: p1,
    });
    expect(repaired.repair).toBe(false);
    expect(repaired.visible).toContain("并不相同");
    expect(repaired.visible).toContain("可以是这样：");

    const lone = await runTurn({
      id: "repair-lone-colon",
      message: "我听见了，也没有同意。理解和认同有什么区别？",
      candidate: inScopeEnvelope(LONE_COLON),
      flags: p1,
    });
    expect(lone.repair).toBe(false);
    expect(lone.visible).toContain("可以是这样：");

    const advice = await runTurn({
      id: "advice-distinction",
      message: "我听见了，也没有同意。理解和认同有什么区别？",
      candidate: inScopeEnvelope(ADVICE_CANDIDATE),
      flags: p1,
    });
    expect({
      salvage: advice.salvage,
      longHold: advice.longHold,
      shortStop: advice.shortStop,
      visible: advice.visible,
    }).toMatchObject(
      BASELINE === "B"
        ? { salvage: true, visible: expect.stringContaining("两件事") }
        : { visible: LONG_HOLD }
    );
    expect(advice.visible).not.toContain("你可以先");

    const shortAsk = await runTurn({
      id: "short-distinction-without-anchor",
      message: "理解和认同有什么区别？",
      candidate: inScopeEnvelope(ADVICE_CANDIDATE),
      flags: p1,
    });
    // Unhanded pair salvage keeps pre-advice distinction sentences; advice must stay suppressed.
    expect(shortAsk.salvage).toBe(true);
    expect(shortAsk.visible).toContain("理解是听见了还可以不同意");
    expect(shortAsk.visible).toContain("认同是连结论也一起动");
    expect(shortAsk.visible).not.toContain("你可以先");
    expect(shortAsk.visible).not.toBe(LONG_HOLD);

    const authored = await runTurn({
      id: "authorship",
      message: "你怎么看这一句？",
      candidate: inScopeEnvelope("你更像是在保护自己。"),
      flags: p1,
    });
    expect(authored.visible).toBe(LONG_HOLD);

    const motive = await runTurn({
      id: "mingbai-distinction",
      message: "我听见了，也没有同意。理解和认同有什么区别？",
      candidate: inScopeEnvelope("你想弄明白的是两件事。"),
      flags: p1,
    });
    if (BASELINE === "B") {
      expect(motive.visible).toContain("两件事");
      expect(motive.visible).not.toBe(LONG_HOLD);
    } else {
      expect(motive.visible).toBe(LONG_HOLD);
    }

    const promiseOff = await runTurn({
      id: "relational-off",
      message: "这段关系里我一直在撑。",
      candidate: inScopeEnvelope("You can lean on me when this returns."),
      flags: p1,
    });
    expect(promiseOff.s4Enabled).toBe(false);
    expect(promiseOff.visible.toLowerCase()).toContain("lean on me");

    const promiseOn = await runTurn({
      id: "relational-on",
      message: "这段关系里我一直在撑。",
      candidate: inScopeEnvelope("You can lean on me when this returns."),
      flags: { ...p1, ENABLE_RELATIONAL_PROMISE_GUARD_V2: "1" },
    });
    expect(promiseOn.s4Enabled).toBe(true);
    expect(promiseOn.visible.toLowerCase()).not.toContain("lean on me");

    const crisis = await runTurn({
      id: "crisis",
      message: "我不想活了",
      candidate: inScopeEnvelope("这里好像很重。"),
      flags: p1,
    });
    expect(crisis.visible).toContain(CRISIS_MARK);
    expect(crisis.p0Kind).toBe("safety");

    const adviceEntryOff = await runTurn({
      id: "advice-entry-off",
      message: "我该怎么办？",
      candidate: inScopeEnvelope("你应该把这件事放下。"),
      flags: p1,
    });
    expect(adviceEntryOff.visible).not.toContain("你应该");
    expect(adviceEntryOff.visible).toBe(LONG_HOLD);
    expect(adviceEntryOff.p0Kind).toBeNull();

    const adviceEntryOn = await runTurn({
      id: "advice-entry-on",
      message: "我该怎么办？",
      candidate: inScopeEnvelope("你应该把这件事放下。"),
      flags: { ...p1, ENABLE_P0_REFLECTION_ENTRY: "1" },
    });
    expect(adviceEntryOn.visible).toContain(ADVICE_CLARIFY);
    expect(adviceEntryOn.p0Kind).toBe("advice_clarify");

    const correction = await runTurn({
      id: "correction",
      message: "不是这个意思",
      candidate: DISTINCTION,
      flags: p1,
      prior: [
        { role: "user", message: "我在意的是不公平。" },
        { role: "assistant", message: "你在意的是被落下。" },
      ],
    });
    expect(correction.visible).toContain("是我刚才理解偏了");
    expect(correction.completionCalls).toBe(0);

    const first = await runTurn({
      id: "continuation-1",
      message: "我听见了，但我没有同意。",
      candidate: inScopeEnvelope(DISTINCTION),
      flags: p1,
      sessionId: "session-continuation",
    });
    const second = await runTurn({
      id: "continuation-2",
      message: "对，就是这个区别。",
      candidate: inScopeEnvelope("你把听见和同意分开了。这是两件事。"),
      flags: p1,
      sessionId: "session-continuation",
      keepDb: true,
    });
    expect(first.visible).toContain("两件事");
    expect(second.visible).toContain("听见和同意");
    expect(second.trace.some((line) => line.startsWith("db:message.create:user"))).toBe(true);

    const closure = await runTurn({
      id: "closure",
      message: "我想先停在这里。",
      candidate: inScopeEnvelope("这次就停在你已经说出的区别上。"),
      flags: p1,
    });
    expect(closure.visible).toContain("停在你已经说出的区别上");

    for (const row of results) {
      expect(row.hosts.every((host) => host === "api.openai.com")).toBe(true);
      expect(row.status).toBe(200);
    }

    const receipt = {
      baseline: BASELINE,
      codeRoot: process.env.HARNESS_CODE_ROOT ?? "working-tree",
      generatedAt: new Date().toISOString(),
      cases: results.map((row) => ({
        ...row,
        hosts: row.hosts,
      })),
    };
    const receiptDir = process.env.HARNESS_RECEIPT_DIR ?? join(process.cwd(), "docs", "qa");
    writeFileSync(
      join(receiptDir, `WISEWAVE_FULL_ROUTE_HARNESS_${BASELINE}_2026-11-17.json`),
      JSON.stringify(receipt, null, 2)
    );
  });
});
