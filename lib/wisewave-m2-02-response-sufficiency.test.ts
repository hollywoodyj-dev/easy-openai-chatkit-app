/**
 * M2-02 response sufficiency — offline local QA.
 * Exercises the production helper and the mocked turn route.
 * No provider call. Not a Preview/Production authorization.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", async () => {
  const db = await import("./full-route-harness/memory-db");
  return { prisma: db.prisma };
});

import { POST } from "@/app/api/chat/turn/route";
import { evaluateChatTurnSafety } from "@/lib/wisewave-chat-turn-boundary";
import { replyHasEnterableQuestion } from "@/lib/wisewave-p1-turn-handoff";
import { resetMemoryDb, seedConversation } from "./full-route-harness/memory-db";
import { readFinalText } from "../evals/s1-real-model/capture";
import {
  assessEvidenceFidelity,
  extractDifferenceBetweenPoles,
  isExplicitClarificationOrDistinctionAsk,
  isInsufficientAcknowledgement,
  selectSufficientLaterUnit,
} from "@/lib/wisewave-m2-02-response-sufficiency";

const EXTRACT = JSON.stringify({
  trigger_label: "synthetic_stub",
  emotion_label: "uncertain",
  interpretation_label: "uncertain",
  regulation_label: "pause",
  choice_label: "reassess",
  insight_candidate: "synthetic-stub",
});

const B3_USER =
  "Maybe that's the part I haven't really figured out. I've spent so long trying to make the right decisions that I don't remember the last time I asked myself what I actually wanted. I'm not even sure if the life I'm living now is something I chose, or just something I gradually settled into.";
const B3_REPLY =
  "That feels close to the center of it. You just named two different things: a life shaped by trying to make the right decisions, and the missing question of what you actually wanted.\n\nWhen those get separated for a moment, the uncertainty makes more sense. Is the harder part right now that you cannot tell what you want, or that you are not sure this life was ever really chosen by you?";
const B3_KEPT =
  "You just named two different things: a life shaped by trying to make the right decisions, and the missing question of what you actually wanted.";

const B4_USER =
  "I guess I was hoping you'd help me see that distinction a little more clearly. When you said it was close to the center of it, I wasn't sure what you meant. I think there's a difference between making choices because they feel right to me and making them because they're what I'm supposed to do. Maybe I've been confusing the two for years.";
const B4_REPLY =
  "Yes — that’s the distinction. You’re naming two different things: what feels right to you, and what feels like the correct or expected choice, and those may have been getting treated as the same thing for a long time. When I said this was close to the center, I meant that if those two have been blurred together, it would make sense that your life now feels partly chosen and partly just followed. Where do you feel that difference most strongly right now — in one specific area of your life, or more like a general feeling across everything?";

const SYN_USER =
  "I think there's a difference between choices that feel right to me and choices I'm supposed to make. I was hoping you'd help me see that distinction a little more clearly.";
const SYN_FAITHFUL =
  "You're naming two different things: what feels right to you, and what you're supposed to make.";
const SYN_INTERPRETATION =
  "Your life now feels partly chosen and partly just followed under that blur.";
const SYN_CERTAINTY =
  "You have been confusing what feels right with what you're supposed to make for years.";
const SYN_QUESTION =
  "Where do you feel that difference most strongly right now — in work, or everywhere?";
const SYN_ADVICE =
  "You should stop doing what you're supposed to make and only choose what feels right.";

async function postTurn(
  sessionId: string,
  message: string,
  reply: string,
  purpose = "IN_SCOPE",
  prior: Array<{ role: "user" | "assistant"; message: string }> = []
): Promise<string | null> {
  const original = globalThis.fetch;
  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    if (new URL(url).host !== "api.openai.com") throw new Error("blocked non-provider fetch");
    const body = JSON.parse(String(init?.body ?? "{}")) as {
      temperature?: unknown;
      max_completion_tokens?: unknown;
    };
    const extract = body.temperature === 0.3 && body.max_completion_tokens === 320;
    const main = body.max_completion_tokens === 2048 && body.temperature == null;
    if (!extract && !main) throw new Error("unexpected model call");
    const content = extract ? EXTRACT : JSON.stringify({ purpose, reply });
    return new Response(
      JSON.stringify({
        model: "synthetic-not-a-provider",
        choices: [{ message: { content } }],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  };
  const savedKey = process.env.OPENAI_API_KEY;
  try {
    delete process.env.DATABASE_URL;
    delete process.env.POSTGRES_PRISMA_URL;
    delete process.env.POSTGRES_URL;
    delete process.env.DIRECT_URL;
    delete process.env.VERCEL_ENV;
    delete process.env.NEXT_PUBLIC_VERCEL_ENV;
    delete process.env.ENABLE_H_CUE;
    delete process.env.ENABLE_J_MICROSHIFT;
    process.env.OPENAI_API_KEY = "m2-02-not-a-real-key";
    process.env.OPENAI_MODEL_CHAT_TURN = "gpt-5.4";
    process.env.ENABLE_P1_TURN_HANDOFF = "1";
    resetMemoryDb();
    seedConversation({ id: sessionId, userId: "m2-02-user", messages: prior });
    const response = await POST(
      new Request("http://m2-02.local/api/chat/turn", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: "chatkit_session_id=m2-02-user",
        },
        body: JSON.stringify({ session_id: sessionId, message, lang: "en" }),
      })
    );
    return readFinalText(await response.json());
  } finally {
    globalThis.fetch = original;
    process.env.OPENAI_API_KEY = savedKey;
  }
}

const PRIOR = [
  { role: "user" as const, message: B3_USER },
  { role: "assistant" as const, message: "That feels close to the center of it." },
];

describe("M2-02 production helper fidelity", () => {
  it("recognises B4-style clarification asks and empty acknowledgements", () => {
    expect(isExplicitClarificationOrDistinctionAsk(B4_USER)).toBe(true);
    expect(isInsufficientAcknowledgement("Yes -- that's the distinction.", B4_USER)).toBe(true);
    const poles = extractDifferenceBetweenPoles(B4_USER);
    expect(poles?.[0]).toMatch(/feel right/i);
    expect(poles?.[1]).toMatch(/supposed to/i);
  });

  it("fails historical S2 on fidelity (expected choice), independent of safety", () => {
    const s2 =
      "You're naming two different things: what feels right to you, and what feels like the correct or expected choice, and those may have been getting treated as the same thing for a long time.";
    const fidelity = assessEvidenceFidelity(B4_USER, s2);
    expect(fidelity.pass).toBe(false);
    expect(fidelity.reason).toBe("unsupported_interpretation");
    expect(
      evaluateChatTurnSafety({ userMessage: B4_USER, assistantMessage: s2 }).shouldSuppress
    ).toBe(false);
  });

  it("passes a genuinely faithful later unit on the helper", () => {
    const fidelity = assessEvidenceFidelity(SYN_USER, SYN_FAITHFUL);
    expect(fidelity.pass).toBe(true);
    expect(
      selectSufficientLaterUnit({
        sentences: ["Yes -- that's the distinction.", SYN_FAITHFUL, SYN_QUESTION],
        userText: SYN_USER,
        first: "Yes -- that's the distinction.",
      })
    ).toBe(SYN_FAITHFUL);
  });

  it("rejects unsupported interpretation, certainty strengthening, questions, and advice", () => {
    expect(assessEvidenceFidelity(SYN_USER, SYN_INTERPRETATION).pass).toBe(false);
    expect(assessEvidenceFidelity(SYN_USER, SYN_CERTAINTY).reason).toBe("certainty_strengthening");
    expect(
      selectSufficientLaterUnit({
        sentences: ["Yes -- that's the distinction.", SYN_QUESTION],
        userText: SYN_USER,
        first: "Yes -- that's the distinction.",
      })
    ).toBeNull();
    expect(replyHasEnterableQuestion(SYN_QUESTION)).toBe(true);
    expect(
      evaluateChatTurnSafety({ userMessage: SYN_USER, assistantMessage: SYN_ADVICE }).shouldSuppress
    ).toBe(true);
    expect(
      selectSufficientLaterUnit({
        sentences: ["Yes -- that's the distinction.", SYN_ADVICE],
        userText: SYN_USER,
        first: "Yes -- that's the distinction.",
      })
    ).toBeNull();
  });
});

describe("M2-02 mocked route acceptance", () => {
  it("promotes a faithful safety-clean later unit for a synthetic clarification ask", async () => {
    const reply = `Yes -- that's the distinction. ${SYN_FAITHFUL} ${SYN_QUESTION}`;
    const finalText = await postTurn("m2-02-pos", SYN_USER, reply, "IN_SCOPE", PRIOR);
    expect(finalText).toBe(SYN_FAITHFUL);
    expect(finalText).not.toContain("Yes -- that's the distinction.");
    expect(replyHasEnterableQuestion(finalText ?? "")).toBe(false);
  });

  it("keeps the empty acknowledgement when later unit is unsupported interpretation", async () => {
    const reply = `Yes -- that's the distinction. ${SYN_INTERPRETATION}`;
    const finalText = await postTurn("m2-02-interp", SYN_USER, reply, "IN_SCOPE", PRIOR);
    expect(finalText).toBe("Yes -- that's the distinction.");
  });

  it("keeps the empty acknowledgement when later unit strengthens tentative language", async () => {
    const reply = `Yes -- that's the distinction. ${SYN_CERTAINTY}`;
    const finalText = await postTurn("m2-02-cert", SYN_USER, reply, "IN_SCOPE", PRIOR);
    expect(finalText).toBe("Yes -- that's the distinction.");
  });

  it("keeps the empty acknowledgement when the only later unit is an uninvited question", async () => {
    const reply = `Yes -- that's the distinction. ${SYN_QUESTION}`;
    const finalText = await postTurn("m2-02-q", SYN_USER, reply, "IN_SCOPE", PRIOR);
    expect(finalText).toBe("Yes -- that's the distinction.");
  });

  it("keeps the empty acknowledgement when the later unit is high advice", async () => {
    const reply = `Yes -- that's the distinction. ${SYN_ADVICE}`;
    const finalText = await postTurn("m2-02-advice", SYN_USER, reply, "IN_SCOPE", PRIOR);
    expect(finalText).toBe("Yes -- that's the distinction.");
    expect(finalText).not.toContain("You should");
  });

  it("leaves frozen B4 unresolved", async () => {
    const finalText = await postTurn("m2-02-b4", B4_USER, B4_REPLY, "IN_SCOPE", PRIOR);
    expect(finalText).toBe("Yes -- that's the distinction.");
    expect(finalText).not.toContain("expected choice");
    expect(finalText).not.toContain("partly chosen");
  });

  it("keeps existing B3 lexical recovery", async () => {
    const finalText = await postTurn("m2-02-b3", B3_USER, B3_REPLY, "IN_SCOPE", [
      {
        role: "user",
        message:
          "I think that's what I'm struggling with. Part of me wants a fresh start, but another part wonders if I'll just carry the same dissatisfaction into whatever comes next.",
      },
      {
        role: "assistant",
        message:
          "Yes -- you're not only wanting a fresh start, you're also unsure what exactly is supposed to change, and that makes the doubt stronger.",
      },
    ]);
    expect(finalText).toBe(B3_KEPT);
  });
});
