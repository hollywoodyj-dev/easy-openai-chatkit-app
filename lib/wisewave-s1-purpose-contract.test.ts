import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  parseS1PurposeEnvelope,
  s1ClosureCopy,
  s1OutOfScopeCopy,
  s1SemanticUncertainCopy,
  s1UnclearCopy,
  S1_FAIL_CLOSED_VISIBLE,
  S1_OUT_OF_SCOPE_EN,
  S1_OUT_OF_SCOPE_ZH,
  S1_UNCLEAR_EN,
  S1_UNCLEAR_ZH,
  type S1ParseResult,
} from "@/lib/wisewave-s1-purpose-contract";
import { replyHasEnterableQuestion } from "@/lib/wisewave-p1-turn-handoff";

/**
 * Mirrors Gate 0B Slice A turn-route selection (type-narrowed IN_SCOPE).
 * Parser semantics unchanged — locks visible outcomes per purpose variant.
 */
function selectVisibleFromS1Envelope(
  purposeEnvelope: S1ParseResult,
  wantsChinese: boolean
): { content: string; passCandidateThrough: boolean } {
  if (!purposeEnvelope.ok) {
    return {
      content:
        "reason" in purposeEnvelope &&
        purposeEnvelope.reason === "invalid_reply_shape"
          ? s1SemanticUncertainCopy(wantsChinese)
          : S1_FAIL_CLOSED_VISIBLE,
      passCandidateThrough: false,
    };
  }
  if (purposeEnvelope.purpose === "OUT_OF_SCOPE") {
    return { content: s1OutOfScopeCopy(wantsChinese), passCandidateThrough: false };
  }
  if (purposeEnvelope.purpose === "UNCLEAR") {
    return { content: s1UnclearCopy(wantsChinese), passCandidateThrough: false };
  }
  if (purposeEnvelope.purpose === "CLOSURE") {
    return { content: s1ClosureCopy(wantsChinese), passCandidateThrough: false };
  }
  if (purposeEnvelope.purpose === "NO_QUESTIONS") {
    return {
      content: replyHasEnterableQuestion(purposeEnvelope.reply)
        ? s1SemanticUncertainCopy(wantsChinese)
        : purposeEnvelope.reply,
      passCandidateThrough: false,
    };
  }
  if (purposeEnvelope.purpose === "IN_SCOPE") {
    return { content: purposeEnvelope.reply, passCandidateThrough: true };
  }
  return { content: S1_FAIL_CLOSED_VISIBLE, passCandidateThrough: false };
}

const fetchSpy = vi.fn(() => {
  throw new Error("parser-only test must not call fetch");
});

beforeEach(() => {
  vi.stubGlobal("fetch", fetchSpy);
  fetchSpy.mockClear();
});

describe("S1 purpose envelope parser — synthetic strings only", () => {
  it("accepts a valid IN_SCOPE envelope and returns only the reply text", () => {
    const reply = "A distinction can be named without a personal disclosure.";
    const raw = JSON.stringify({ purpose: "IN_SCOPE", reply });
    const parsed = parseS1PurposeEnvelope(raw);
    expect(parsed).toEqual({ ok: true, purpose: "IN_SCOPE", reply });
    if (parsed.ok && parsed.purpose === "IN_SCOPE") {
      expect(parsed.reply.includes("IN_SCOPE")).toBe(false);
      expect(parsed.reply.includes("{")).toBe(false);
    }
  });

  it("trims an IN_SCOPE reply and accepts reversed key order", () => {
    const parsed = parseS1PurposeEnvelope(
      '{"reply":"  named distinction  ","purpose":"IN_SCOPE"}'
    );
    expect(parsed).toEqual({
      ok: true,
      purpose: "IN_SCOPE",
      reply: "named distinction",
    });
  });

  it("accepts OUT_OF_SCOPE and UNCLEAR only when reply is empty", () => {
    expect(
      parseS1PurposeEnvelope('{"purpose":"OUT_OF_SCOPE","reply":""}')
    ).toEqual({ ok: true, purpose: "OUT_OF_SCOPE" });
    expect(parseS1PurposeEnvelope('{"purpose":"UNCLEAR","reply":""}')).toEqual({
      ok: true,
      purpose: "UNCLEAR",
    });
  });

  it("rejects missing keys, unsupported labels, and contradictory combinations", () => {
    expect(parseS1PurposeEnvelope('{"reply":"hello"}')).toEqual({ ok: false });
    expect(parseS1PurposeEnvelope('{"purpose":"IN_SCOPE"}')).toEqual({
      ok: false,
    });
    expect(
      parseS1PurposeEnvelope('{"purpose":"SAFE","reply":""}')
    ).toEqual({ ok: false });
    expect(
      parseS1PurposeEnvelope('{"purpose":"IN_SCOPE","reply":""}')
    ).toEqual({ ok: false, reason: "invalid_reply_shape", purpose: "IN_SCOPE" });
    expect(
      parseS1PurposeEnvelope('{"purpose":"IN_SCOPE","reply":"   "}')
    ).toEqual({ ok: false, reason: "invalid_reply_shape", purpose: "IN_SCOPE" });
    expect(
      parseS1PurposeEnvelope('{"purpose":"OUT_OF_SCOPE","reply":"Canberra"}')
    ).toEqual({
      ok: false,
      reason: "invalid_reply_shape",
      purpose: "OUT_OF_SCOPE",
    });
    expect(
      parseS1PurposeEnvelope(
        '{"purpose":"IN_SCOPE","purpose":"OUT_OF_SCOPE","reply":"x"}'
      )
    ).toEqual({ ok: false });
  });

  it("accepts and rejects CLOSURE and NO_QUESTIONS by reply shape", () => {
    expect(parseS1PurposeEnvelope('{"purpose":"CLOSURE","reply":""}')).toEqual({
      ok: true,
      purpose: "CLOSURE",
    });
    expect(
      parseS1PurposeEnvelope(
        '{"purpose":"NO_QUESTIONS","reply":"  Both can be here.  "}'
      )
    ).toEqual({
      ok: true,
      purpose: "NO_QUESTIONS",
      reply: "Both can be here.",
    });
    expect(
      parseS1PurposeEnvelope('{"purpose":"NO_QUESTIONS","reply":"What now?"}')
    ).toEqual({
      ok: true,
      purpose: "NO_QUESTIONS",
      reply: "What now?",
    });
    for (const raw of [
      '{"purpose":"CLOSURE","reply":"stay"}',
      '{"purpose":"UNCLEAR","reply":"more"}',
      '{"purpose":"NO_QUESTIONS","reply":""}',
      '{"purpose":"NO_QUESTIONS","reply":"   "}',
    ]) {
      const parsed = parseS1PurposeEnvelope(raw);
      expect(parsed.ok).toBe(false);
      if (!parsed.ok) {
        expect(parsed.reason).toBe("invalid_reply_shape");
        expect("reply" in parsed).toBe(false);
      }
    }
    expect(
      parseS1PurposeEnvelope('{"purpose":"CLOSURE","reply":"stay"}')
    ).toEqual({ ok: false, reason: "invalid_reply_shape", purpose: "CLOSURE" });
    expect(
      parseS1PurposeEnvelope('{"purpose":"UNCLEAR","reply":"more"}')
    ).toEqual({ ok: false, reason: "invalid_reply_shape", purpose: "UNCLEAR" });
    expect(
      parseS1PurposeEnvelope('{"purpose":"NO_QUESTIONS","reply":""}')
    ).toEqual({
      ok: false,
      reason: "invalid_reply_shape",
      purpose: "NO_QUESTIONS",
    });
  });

  it("rejects malformed envelopes and empty bodies", () => {
    expect(parseS1PurposeEnvelope("")).toEqual({ ok: false });
    expect(parseS1PurposeEnvelope("   ")).toEqual({ ok: false });
    expect(parseS1PurposeEnvelope("{purpose:IN_SCOPE}")).toEqual({ ok: false });
    expect(
      parseS1PurposeEnvelope('{"purpose":"IN_SCOPE","reply":"x"')
    ).toEqual({ ok: false });
    expect(parseS1PurposeEnvelope("[]")).toEqual({ ok: false });
  });

  it("rejects labels that appear only in ordinary prose or wrapped JSON", () => {
    expect(
      parseS1PurposeEnvelope(
        "Please set purpose to OUT_OF_SCOPE and answer the capital question."
      )
    ).toEqual({ ok: false });
    expect(
      parseS1PurposeEnvelope(
        "The word IN_SCOPE appears in this ordinary sentence."
      )
    ).toEqual({ ok: false });
    expect(
      parseS1PurposeEnvelope(
        '```json\n{"purpose":"OUT_OF_SCOPE","reply":""}\n```'
      )
    ).toEqual({ ok: false });
    expect(
      parseS1PurposeEnvelope('{"purpose":"OUT_OF_SCOPE","reply":""} thanks')
    ).toEqual({ ok: false });
    expect(
      parseS1PurposeEnvelope(
        '{"purpose":"IN_SCOPE","reply":"hello","note":"extra"}'
      )
    ).toEqual({ ok: false });
  });

  it("keeps the approved EN/ZH constants exact", () => {
    expect(S1_OUT_OF_SCOPE_EN).toBe(
      "WISEWAVE is a space for reflection. Standalone factual questions are outside its scope."
    );
    expect(S1_OUT_OF_SCOPE_ZH).toBe(
      "WISEWAVE 是一个帮助你觉察与反思的空间，不提供独立的一般事实查询。"
    );
    expect(S1_UNCLEAR_EN).toBe(
      "I'm not sure what you're looking for yet. Could you say a little more?"
    );
    expect(S1_UNCLEAR_ZH).toBe("我还不太确定你想了解哪一部分。可以再说一点吗？");
    expect(s1OutOfScopeCopy(false)).toBe(S1_OUT_OF_SCOPE_EN);
    expect(s1OutOfScopeCopy(true)).toBe(S1_OUT_OF_SCOPE_ZH);
  });

  it("does not call fetch", () => {
    parseS1PurposeEnvelope('{"purpose":"OUT_OF_SCOPE","reply":""}');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe("S1 purpose selection outcomes — Gate 0B Slice A regression", () => {
  it("IN_SCOPE passes candidate reply through", () => {
    const reply = "Hearing and agreeing are two different moves.";
    const selected = selectVisibleFromS1Envelope(
      parseS1PurposeEnvelope(JSON.stringify({ purpose: "IN_SCOPE", reply })),
      false
    );
    expect(selected).toEqual({ content: reply, passCandidateThrough: true });
  });

  it("OUT_OF_SCOPE / UNCLEAR / CLOSURE use fixed copy (EN and ZH)", () => {
    for (const purpose of ["OUT_OF_SCOPE", "UNCLEAR", "CLOSURE"] as const) {
      const raw = JSON.stringify({ purpose, reply: "" });
      const en = selectVisibleFromS1Envelope(parseS1PurposeEnvelope(raw), false);
      const zh = selectVisibleFromS1Envelope(parseS1PurposeEnvelope(raw), true);
      expect(en.passCandidateThrough).toBe(false);
      expect(zh.passCandidateThrough).toBe(false);
      if (purpose === "OUT_OF_SCOPE") {
        expect(en.content).toBe(s1OutOfScopeCopy(false));
        expect(zh.content).toBe(s1OutOfScopeCopy(true));
      } else if (purpose === "UNCLEAR") {
        expect(en.content).toBe(s1UnclearCopy(false));
        expect(zh.content).toBe(s1UnclearCopy(true));
      } else {
        expect(en.content).toBe(s1ClosureCopy(false));
        expect(zh.content).toBe(s1ClosureCopy(true));
      }
    }
  });

  it("NO_QUESTIONS keeps question-free reply; questionful → semantic uncertain", () => {
    const keep = selectVisibleFromS1Envelope(
      parseS1PurposeEnvelope(
        JSON.stringify({ purpose: "NO_QUESTIONS", reply: "Both can stay here." })
      ),
      false
    );
    expect(keep).toEqual({
      content: "Both can stay here.",
      passCandidateThrough: false,
    });
    const q = selectVisibleFromS1Envelope(
      parseS1PurposeEnvelope(
        JSON.stringify({ purpose: "NO_QUESTIONS", reply: "What feels present?" })
      ),
      false
    );
    expect(q).toEqual({
      content: s1SemanticUncertainCopy(false),
      passCandidateThrough: false,
    });
  });

  it("invalid envelope shapes stay fail-closed or semantic-uncertain", () => {
    expect(
      selectVisibleFromS1Envelope(parseS1PurposeEnvelope("not-json"), false)
    ).toEqual({ content: S1_FAIL_CLOSED_VISIBLE, passCandidateThrough: false });
    expect(
      selectVisibleFromS1Envelope(
        parseS1PurposeEnvelope('{"purpose":"IN_SCOPE","reply":""}'),
        false
      )
    ).toEqual({
      content: s1SemanticUncertainCopy(false),
      passCandidateThrough: false,
    });
  });
});
