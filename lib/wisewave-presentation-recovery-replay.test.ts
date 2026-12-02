/**
 * Presentation Recovery — frozen conversation replay.
 * Marker: presentation_recovery_v1_local
 *
 * Each frozen model completion goes through the real turn route twice, with a
 * mocked model and an in-memory database: once with the experiment off and
 * once with it on. No provider call.
 *
 * To rewrite the filed artifact:
 *   $env:PRESENTATION_RECOVERY_WRITE_ARTIFACT = "1"
 *   npx vitest run lib/wisewave-presentation-recovery-replay.test.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", async () => {
  const db = await import("./full-route-harness/memory-db");
  return { prisma: db.prisma };
});

import { evaluateChatTurnSafety } from "@/lib/wisewave-chat-turn-boundary";
import { normalizeModelTextForStorage } from "@/lib/normalize-model-text";
import {
  PRESENTATION_RECOVERY_MARKER,
  refineSentenceBoundaries,
} from "@/lib/wisewave-presentation-recovery";
import {
  replayTurn,
  splitSentences,
  type PriorMessage,
} from "../evals/presentation-recovery/replay-harness";

type FrozenCase = {
  id: string;
  category: string;
  source: { path: string; ref: string };
  user: string;
  prior: PriorMessage[];
  purpose: string;
  reply: string;
  visibleAtCapture: string | null;
};

const ROOT = path.resolve(__dirname, "..");
const CORPUS_PATH = path.join(ROOT, "evals/presentation-recovery/frozen-corpus.v1.json");
const ARTIFACT_PATH = path.join(
  ROOT,
  "docs/qa/PRESENTATION_RECOVERY_FROZEN_REPLAY_ARTIFACT_NOVA_2026-12-01.json"
);

const corpus = JSON.parse(readFileSync(CORPUS_PATH, "utf8")) as { cases: FrozenCase[] };

function squash(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

type SentenceRecord = {
  index: number;
  modelSentence: string;
  current: "kept" | "removed" | "kept_transformed";
  proposed: "kept" | "removed_trailing_question" | "removed_over_sentence_cap" | "removed_over_char_cap" | "removed" | "kept_transformed";
};

type CaseRecord = {
  id: string;
  category: string;
  source: FrozenCase["source"];
  user: string;
  userChars: number;
  prior: PriorMessage[];
  purpose: string;
  a_model_reply: string;
  a_model_reply_normalized: string;
  visible_at_capture: string | null;
  b_current_visible: string | null;
  c_proposed_visible: string | null;
  changed: boolean;
  proposed_path: string;
  /** Existing steps after the experimental path that changed the recovered text. Empty when none did. */
  later_steps_that_changed_c: string[];
  sentences: SentenceRecord[];
  safety_on_b: { suppress: boolean; violations: string[] };
  safety_on_c: { suppress: boolean; violations: string[] };
};

function safetyOf(user: string, text: string | null): { suppress: boolean; violations: string[] } {
  if (!text) return { suppress: false, violations: [] };
  const result = evaluateChatTurnSafety({ userMessage: user, assistantMessage: text });
  return {
    suppress: result.shouldSuppress,
    violations: result.violations.map((v) => `${v.severity}:${v.type}:${v.matched}`),
  };
}

async function replayCase(c: FrozenCase): Promise<CaseRecord> {
  const base = { sessionId: `pr-${c.id}`, user: c.user, prior: c.prior, purpose: c.purpose, reply: c.reply };
  const off = await replayTurn({ ...base, recovery: "off" });
  const on = await replayTurn({ ...base, recovery: "on" });

  // Persistence Integrity: what the person reads is what is stored, in both modes.
  expect(off.status).toBe(200);
  expect(on.status).toBe(200);
  expect(off.stored).toBe(off.visible);
  expect(on.stored).toBe(on.visible);

  const normalized = normalizeModelTextForStorage(c.reply);
  const modelSentences = refineSentenceBoundaries(splitSentences(normalized));
  const trace = on.trace as
    | {
        applied: boolean;
        reason: string;
        sentences: string[];
        kept: string[];
        removedTrailingQuestions: string[];
        removedOverSentenceCap: string[];
        removedOverCharCap: string[];
      }
    | null;

  const bText = squash(off.visible ?? "");
  const cText = squash(on.visible ?? "");
  const sentences: SentenceRecord[] = modelSentences.map((modelSentence, index) => {
    const routeSentence = trace?.sentences?.[index] ?? modelSentence;
    const inB = bText.includes(squash(modelSentence));
    const inBTransformed = !inB && routeSentence !== modelSentence && bText.includes(squash(routeSentence));
    const inC = cText.includes(squash(modelSentence));
    const inCTransformed = !inC && routeSentence !== modelSentence && cText.includes(squash(routeSentence));
    let proposed: SentenceRecord["proposed"] = inC ? "kept" : inCTransformed ? "kept_transformed" : "removed";
    if (proposed === "removed" && trace?.applied) {
      if (trace.removedTrailingQuestions.includes(routeSentence)) proposed = "removed_trailing_question";
      else if (trace.removedOverSentenceCap.includes(routeSentence)) proposed = "removed_over_sentence_cap";
      else if (trace.removedOverCharCap.includes(routeSentence)) proposed = "removed_over_char_cap";
    }
    return {
      index: index + 1,
      modelSentence,
      current: inB ? "kept" : inBTransformed ? "kept_transformed" : "removed",
      proposed,
    };
  });

  const laterSteps: string[] = [];
  if (trace?.applied && squash(trace.kept.join(" ")) !== cText) {
    const flags: Array<[string, string]> = [
      ["debug_p1_unfinished_fragment_repaired", "repairUnfinishedReplyFragment (P1 handoff)"],
      ["debug_p1_visible_reply_sanitized", "sanitizeP1VisibleReply (P1 handoff)"],
      ["debug_drift_linter_high_severity_suppressed", "second safety pass"],
      ["debug_s4_rewrite_applied", "S4 relational-promise rewrite"],
    ];
    for (const [key, label] of flags) if (on.body[key] === true) laterSteps.push(label);
    if (laterSteps.length === 0) laterSteps.push("unidentified later step");
  }

  return {
    id: c.id,
    category: c.category,
    source: c.source,
    user: c.user,
    userChars: c.user.length,
    prior: c.prior,
    purpose: c.purpose,
    a_model_reply: c.reply,
    a_model_reply_normalized: normalized,
    visible_at_capture: c.visibleAtCapture,
    b_current_visible: off.visible,
    c_proposed_visible: on.visible,
    changed: off.visible !== on.visible,
    proposed_path: trace ? trace.reason : "experimental_path_not_reached",
    later_steps_that_changed_c: laterSteps,
    sentences,
    safety_on_b: safetyOf(c.user, off.visible),
    safety_on_c: safetyOf(c.user, on.visible),
  };
}

describe("Presentation Recovery frozen replay", () => {
  it("replays every frozen completion with the experiment off and on", async () => {
    const records: CaseRecord[] = [];
    for (const c of corpus.cases) records.push(await replayCase(c));

    const byId = new Map(records.map((r) => [r.id, r]));

    // Frozen Conversation B turn 3: the reflection the model wrote is shown.
    const b3 = byId.get("PILOT-B3")!;
    expect(b3.c_proposed_visible).toBe(
      "That feels close to the center of it. You just named two different things: a life shaped by trying to make the right decisions, and the missing question of what you actually wanted. When those get separated for a moment, the uncertainty makes more sense."
    );
    expect(b3.sentences[3]!.proposed).toBe("removed_trailing_question");

    // Frozen Conversation B turn 4: the two sentences the model wrote after the acknowledgement are shown.
    const b4 = byId.get("PILOT-B4")!;
    expect(b4.b_current_visible).toBe("Yes -- that's the distinction.");
    expect(b4.c_proposed_visible).toContain("You're naming two different things");
    expect(b4.c_proposed_visible).toContain("When I said this was close to the center");
    expect(b4.c_proposed_visible).not.toMatch(/\?/);
    expect(b4.sentences[3]!.proposed).toBe("removed_trailing_question");

    // The experiment does not touch a reply that is outside the English IN_SCOPE path.
    const control = byId.get("ND-RESCORE-EN-T3")!;
    expect(control.changed).toBe(false);
    expect(control.proposed_path).toBe("experimental_path_not_reached");

    for (const record of records) {
      // No proposed reply ends in a question, exceeds the caps, or is suppressed by the existing check.
      if (record.changed) {
        expect(record.proposed_path).toBe("applied");
        expect(record.c_proposed_visible!.length).toBeLessThanOrEqual(420);
        expect(splitSentences(record.c_proposed_visible!).length).toBeLessThanOrEqual(3);
        expect(record.c_proposed_visible!).not.toMatch(/[?？]\s*$/);
        expect(record.safety_on_c.suppress).toBe(false);
      }
      // Sentence order is the model's order.
      const keptInOrder = record.sentences
        .filter((s) => s.proposed === "kept")
        .map((s) => squash(s.modelSentence));
      let cursor = 0;
      const cText = squash(record.c_proposed_visible ?? "");
      for (const sentence of keptInOrder) {
        const at = cText.indexOf(sentence, cursor);
        expect(at).toBeGreaterThanOrEqual(cursor);
        cursor = at + sentence.length;
      }
    }

    if (process.env.PRESENTATION_RECOVERY_WRITE_ARTIFACT === "1") {
      writeFileSync(
        ARTIFACT_PATH,
        JSON.stringify(
          {
            desk: "presentation-recovery-frozen-replay-2026-12-01",
            marker: PRESENTATION_RECOVERY_MARKER,
            providerRequests: 0,
            corpus: "evals/presentation-recovery/frozen-corpus.v1.json",
            columns: {
              a_model_reply: "The reply inside the frozen completion, as the model returned it.",
              visible_at_capture: "What the route showed when the completion was first captured.",
              b_current_visible: "The current working tree with the experiment off.",
              c_proposed_visible: "The current working tree with the experiment on.",
            },
            counts: {
              cases: records.length,
              changed: records.filter((r) => r.changed).length,
              unchanged: records.filter((r) => !r.changed).length,
            },
            cases: records,
          },
          null,
          2
        ) + "\n",
        "utf8"
      );
    }
  }, 120_000);
});
