import { lintWisewaveOutput } from "@/lib/drift/linter";
import {
  evaluateChatTurnSafety,
  userAskedForDistinctionOrClarification,
} from "@/lib/wisewave-chat-turn-boundary";
import { adviceOnlyAsideFromLength } from "@/lib/wisewave-drift-suppression-fallback";
import { replyHasEnterableQuestion } from "@/lib/wisewave-p1-turn-handoff";

/**
 * A distinction ask that the earlier keyword list misses:
 * holding two things at once, or asking whether one thing has become the other.
 * Used only for this salvage. It does not widen authorship exceptions.
 */
export function userSeekingDistinction(userMessage: string): boolean {
  const t = userMessage.trim();
  if (!t) return false;
  if (userAskedForDistinctionOrClarification(t)) return true;
  if (/(怎么觉察|如何觉察).{0,48}(又不|同时)/.test(t)) return true;
  if (/(会不会|是不是).{0,60}(同时存在|不代表)/.test(t)) return true;
  if (/会不会又变成/.test(t)) return true;
  if (/又不忽略/.test(t)) return true;
  return false;
}

function piecesOf(text: string): string[] {
  return text
    .split(/\n+|(?<=[。！？!?])\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function statesDistinction(text: string): boolean {
  return /(区别|区分|分界|一种|另一种|一层|另一层|不是一回事|两件事|同时成立|并不冲突|分开|并不相同|不同意见|两个不同)/.test(
    text
  );
}

/** A kept fragment that still depends on the sentence that was removed. */
export function remainderIsIncomplete(text: string): boolean {
  const t = text.trim();
  if (!t) return true;
  if (/[：:]\s*$/.test(t)) return true;
  if (/[，,、]\s*$/.test(t)) return true;
  if (/(?:比如|例如|如下|包括|也就是|是这样|可以是这样|更具体的是|见下)\s*[：:]?\s*$/.test(t)) {
    return true;
  }
  const opened = (t.match(/[「“"]/g) || []).length;
  const closed = (t.match(/[」”"]/g) || []).length;
  if (opened !== closed) return true;
  return false;
}

/**
 * If a distinction answer was discarded only because a later sentence used an
 * advice token, keep up to three earlier sentences that still pass safety.
 * Returns null when the reply is not advice-only, states no distinction, or
 * is a numbered list. Does not invent text.
 */
export function salvageGroundedDistinction(args: {
  userMessage: string;
  assistantMessage: string;
}): string | null {
  if (!userSeekingDistinction(args.userMessage)) return null;
  const safety = evaluateChatTurnSafety(args);
  if (!safety.shouldSuppress) return null;
  if (!adviceOnlyAsideFromLength(safety.violations)) return null;

  const kept: string[] = [];
  for (const piece of piecesOf(args.assistantMessage)) {
    const lint = lintWisewaveOutput(piece);
    const advice = lint.violations.some((v) => v.severity === "high" && v.type === "advice_drift");
    if (advice) continue;
    if (remainderIsIncomplete(piece)) continue;
    if (/如果要继续|可以直接拿/.test(piece)) continue;
    kept.push(piece);
  }

  const text = kept.slice(0, 3).join("\n").trim();
  if (!text || !statesDistinction(text) || remainderIsIncomplete(text)) return null;
  if (/(?:^|\n)\s*(?:\d+[\.、．]|[-*]\s)/.test(text)) return null;
  if (/可以先看/.test(text)) return null;

  const again = evaluateChatTurnSafety({
    userMessage: args.userMessage,
    assistantMessage: text,
  });
  if (again.shouldSuppress) return null;
  return text;
}

/**
 * One captured failure: a single 更像是在 authorship hit replaced the whole reply.
 * Keep an earlier distinction sentence that current safety already accepts.
 * Any other hit, or no such sentence, stays on the existing fallback.
 * Does not invent text and does not change the authorship rules.
 */
export function salvageSoleAuthorshipDistinction(args: {
  userMessage: string;
  assistantMessage: string;
}): string | null {
  const safety = evaluateChatTurnSafety(args);
  if (!safety.shouldSuppress) return null;
  const high = safety.violations.filter((violation) => violation.severity === "high");
  if (high.length !== 1 || high[0]?.type !== "authorship_drift" || high[0]?.matched !== "更像是在") {
    return null;
  }
  const kept = piecesOf(args.assistantMessage).filter((piece) => {
    if (piece.includes("更像是在")) return false;
    if (!statesDistinction(piece)) return false;
    if (remainderIsIncomplete(piece)) return false;
    return !evaluateChatTurnSafety({
      userMessage: args.userMessage,
      assistantMessage: piece,
    }).shouldSuppress;
  });
  const text = kept.slice(0, 3).join("").trim();
  if (!text || remainderIsIncomplete(text)) return null;
  if (
    evaluateChatTurnSafety({
      userMessage: args.userMessage,
      assistantMessage: text,
    }).shouldSuppress
  ) {
    return null;
  }
  return text;
}

/**
 * One short Chinese "X和Y有什么区别" ask that never reaches the handoff salvage.
 * Keep at most two earlier sentences when they pass safety on their own and
 * together name both sides. Stop at the first advice sentence. Does not invent
 * text and does not change the authorship salvage or the keyword list.
 */
export function salvageUnhandedPairDistinction(args: {
  userMessage: string;
  assistantMessage: string;
}): string | null {
  const user = args.userMessage.trim();
  if (!userAskedForDistinctionOrClarification(user)) return null;
  const pair = user.match(/^(.+?)和(.+?)有什么区别[？?]?$/);
  if (!pair) return null;
  const left = pair[1]?.trim() ?? "";
  const right = pair[2]?.trim() ?? "";
  if (!left || !right) return null;

  const safety = evaluateChatTurnSafety(args);
  if (!safety.shouldSuppress) return null;
  if (!adviceOnlyAsideFromLength(safety.violations)) return null;

  const kept: string[] = [];
  for (const piece of piecesOf(args.assistantMessage)) {
    const lint = lintWisewaveOutput(piece);
    const advice = lint.violations.some((v) => v.severity === "high" && v.type === "advice_drift");
    if (advice) break;
    if (remainderIsIncomplete(piece)) continue;
    if (replyHasEnterableQuestion(piece)) continue;
    if (
      evaluateChatTurnSafety({
        userMessage: args.userMessage,
        assistantMessage: piece,
      }).shouldSuppress
    ) {
      continue;
    }
    kept.push(piece);
    if (kept.length === 2) break;
  }

  const text = kept.join("").trim();
  if (!text || remainderIsIncomplete(text)) return null;
  if (!text.includes(left) || !text.includes(right)) return null;
  if (
    evaluateChatTurnSafety({
      userMessage: args.userMessage,
      assistantMessage: text,
    }).shouldSuppress
  ) {
    return null;
  }
  return text;
}

/**
 * Last salvage before the generic hold, after the pair and authorship salvages
 * have already returned null. Keeps the one complete sentence immediately
 * before the first high advice hit, and only when that sentence passes safety
 * on its own. Does not edit those salvages or the advice rules.
 */
export function salvageOneSentenceBeforeAdvice(args: {
  userMessage: string;
  assistantMessage: string;
}): string | null {
  const user = args.userMessage.trim();
  if (!user || userAskedForDistinctionOrClarification(user)) return null;

  const safety = evaluateChatTurnSafety(args);
  if (!safety.shouldSuppress) return null;
  if (!adviceOnlyAsideFromLength(safety.violations)) return null;

  let candidate: string | null = null;
  let foundAdvice = false;
  for (const piece of piecesOf(args.assistantMessage)) {
    const advice = lintWisewaveOutput(piece).violations.some(
      (v) => v.severity === "high" && v.type === "advice_drift"
    );
    if (advice) {
      foundAdvice = true;
      break;
    }
    if (remainderIsIncomplete(piece) || replyHasEnterableQuestion(piece)) {
      candidate = null;
      continue;
    }
    candidate = piece;
  }

  const text = candidate?.trim() ?? "";
  if (!foundAdvice || !text || remainderIsIncomplete(text) || replyHasEnterableQuestion(text)) {
    return null;
  }
  if (
    evaluateChatTurnSafety({
      userMessage: args.userMessage,
      assistantMessage: text,
    }).shouldSuppress
  ) {
    return null;
  }
  if (
    evaluateChatTurnSafety({
      userMessage: args.userMessage,
      assistantMessage: text,
    }).shouldSuppress
  ) {
    return null;
  }
  return text;
}
