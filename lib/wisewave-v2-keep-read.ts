/**
 * One selected Keep, added to the current conversation. Stage 2 local only.
 * Tree permit, 4 November 2026. Synthetic use only. The flag stays default-off.
 * Saving a Keep does not add it. One conversation does not read another Keep.
 */

import { createHash } from "crypto";
import { resolveWwV2SpacesServerEnablement } from "@/lib/wisewave-v2-spaces";

export const WW_V2_KEEP_READ = {
  entryEn: "Use a saved reflection",
  entryZh: "引用一条已保存的反思",
  noticeEn:
    "After you add it, this content is sent to the AI as context for this conversation. The words shown here are the words that are sent. Each later ordinary message in this conversation sends them again. The provider may keep what was sent under its standard abuse-monitoring retention.",
  noticeZh:
    "加入后，上面显示的文字会作为这次对话的上下文发给 AI。显示出来的文字就是发出去的文字。这次对话之后的每一条普通消息都会再发送一次。服务商可能按它的标准滥用监控保留已发送的内容。",
  addEn: "Add to this conversation",
  addZh: "加入本次对话",
  indicatorEn: "This reflection is part of this conversation.",
  indicatorZh: "这条反思已加入本次对话。",
  removeEn: "Remove from this conversation",
  removeZh: "从本次对话移除",
  removedEn:
    "This stops attaching it to later messages. It does not unsend what was already sent, and it does not clear stored replies, the conversation summary, or the provider's copy.",
  removedZh:
    "这只会停止以后再把它附加到消息上。它不会撤回已经发出的内容，也不会清除已经存下的回复、对话摘要或服务商那边的副本。",
} as const;

export function keepReadCopy(wantsChinese: boolean) {
  if (wantsChinese) {
    return {
      entry: WW_V2_KEEP_READ.entryZh,
      notice: WW_V2_KEEP_READ.noticeZh,
      add: WW_V2_KEEP_READ.addZh,
      indicator: WW_V2_KEEP_READ.indicatorZh,
      remove: WW_V2_KEEP_READ.removeZh,
      removed: WW_V2_KEEP_READ.removedZh,
    };
  }
  return {
    entry: WW_V2_KEEP_READ.entryEn,
    notice: WW_V2_KEEP_READ.noticeEn,
    add: WW_V2_KEEP_READ.addEn,
    indicator: WW_V2_KEEP_READ.indicatorEn,
    remove: WW_V2_KEEP_READ.removeEn,
    removed: WW_V2_KEEP_READ.removedEn,
  };
}

function envFlagTruthy(raw: string | undefined): boolean {
  const value = raw?.trim().toLowerCase();
  return value === "true" || value === "1" || value === "yes";
}

/** Local synthetic/test use only. Preview and production stay off. */
export function resolveWwV2KeepReadEnablement() {
  const flagSet = envFlagTruthy(process.env.ENABLE_WW_V2_KEEP_READ);
  const vercelEnv =
    process.env.NEXT_PUBLIC_VERCEL_ENV?.trim() || process.env.VERCEL_ENV?.trim() || null;
  const hosted = vercelEnv === "preview" || vercelEnv === "production";
  const spacesOn = resolveWwV2SpacesServerEnablement().enabled;
  return { flagSet, vercelEnv, hosted, spacesOn, enabled: flagSet && spacesOn && !hosted };
}

export function keepReadEntryVisible(args: {
  section: number | null;
  spacesOn: boolean;
  savedCount: number;
}): boolean {
  return args.spacesOn && args.section === 2 && args.savedCount > 0;
}

export type KeepReadPhase = "closed" | "list" | "review" | "added" | "removed";

export type KeepReadState = {
  phase: KeepReadPhase;
  keepId: string | null;
  conversationId: string | null;
  permitId: string | null;
};

export function closedKeepRead(): KeepReadState {
  return { phase: "closed", keepId: null, conversationId: null, permitId: null };
}

export function openSavedReflections(state: KeepReadState): KeepReadState {
  const keepAttachment = state.phase === "added" || state.phase === "list" || state.phase === "review";
  return {
    phase: "list",
    keepId: null,
    conversationId: keepAttachment ? state.conversationId : null,
    permitId: keepAttachment ? state.permitId : null,
  };
}

export function selectKeep(state: KeepReadState, keepId: string): KeepReadState {
  if (state.phase !== "list" && state.phase !== "review") return state;
  const id = keepId.trim();
  if (!id) return state;
  return {
    phase: "review",
    keepId: id,
    conversationId: state.conversationId,
    permitId: state.permitId,
  };
}

export function addKeepToConversation(
  state: KeepReadState,
  conversationId: string,
  permitId: string
): KeepReadState {
  if (state.phase !== "review" || !state.keepId || !conversationId.trim() || !permitId.trim()) return state;
  return { phase: "added", keepId: state.keepId, conversationId, permitId };
}

export function removeKeepPermission(state: KeepReadState): KeepReadState {
  if (!state.permitId) return state;
  if (state.phase !== "added" && state.phase !== "list" && state.phase !== "review") return state;
  return { phase: "removed", keepId: null, conversationId: null, permitId: null };
}

export function keepReadStale(keepId: string | null): KeepReadState {
  if (!keepId) return closedKeepRead();
  return { phase: "review", keepId, conversationId: null, permitId: null };
}

/** Exact text shown on the review screen and placed in the model request. */
export function keepReadSentFragment(body: string): string {
  return body;
}

export function hashKeepBody(body: string): string {
  return createHash("sha256").update(keepReadSentFragment(body), "utf8").digest("hex");
}

export function judgeConsumedPermit(args: {
  consumed: { keepId: string; bodySha256: string } | null;
  keep: { id: string; status: string; body: string } | null;
}): "replayed" | "deleted" | "mismatch" | "ok" {
  if (!args.consumed) return "replayed";
  if (!args.keep || args.keep.status !== "confirmed") return "deleted";
  if (args.keep.id !== args.consumed.keepId) return "mismatch";
  if (hashKeepBody(args.keep.body) !== args.consumed.bodySha256) return "mismatch";
  return "ok";
}

export function decideKeepRead(args: {
  requestedId: string;
  enabled: boolean;
  safety: boolean;
  keep: { status: string; body: string } | null;
}): { outcome: "absent" | "blocked" | "safety_suppressed" | "not_owned" | "attached"; appendix: string } {
  if (!args.requestedId.trim()) return { outcome: "absent", appendix: "" };
  if (!args.enabled) return { outcome: "blocked", appendix: "" };
  if (args.safety) return { outcome: "safety_suppressed", appendix: "" };
  if (!args.keep || args.keep.status !== "confirmed" || !args.keep.body.trim()) {
    return { outcome: "not_owned", appendix: "" };
  }
  return { outcome: "attached", appendix: keepReadAppendix(args.keep.body) };
}

export function keepReadAppendix(body: string): string {
  const text = keepReadSentFragment(body);
  return (
    "\n\nSaved reflection added to this conversation. The person reviewed this text and chose to add it. " +
    "Use it as context for this conversation. Later replies may continue to use it. " +
    "Do not say that no reflection was added or that it is missing. " +
    "Do not read any other saved reflection.\n" +
    text
  );
}

export type KeepHistoryAccess = "open" | "allow" | "deny";

export const KEEP_HISTORY_UNTRUSTED = "keep_history_untrusted";

/**
 * A conversation that has ever had a Keep permit requires the owner's bearer.
 * A consumed or removed permit still counts. No permit leaves ordinary cookie chat unchanged.
 */
export function keepHistoryAccess(input: {
  permitExists: boolean;
  bearerUserId: string | null;
  ownerId: string | null;
}): KeepHistoryAccess {
  if (!input.permitExists) return "open";
  if (input.bearerUserId && input.ownerId && input.bearerUserId === input.ownerId) return "allow";
  return "deny";
}

/** Session list: omit a guarded conversation unless the caller is the owner bearer. */
export function visibleKeepHistoryRows<T extends { id: string }>(
  rows: readonly T[],
  guardedOwners: ReadonlyMap<string, string>,
  bearerUserId: string | null
): T[] {
  return rows.filter((row) => {
    const ownerId = guardedOwners.get(row.id) ?? null;
    return (
      keepHistoryAccess({
        permitExists: ownerId !== null,
        bearerUserId,
        ownerId,
      }) !== "deny"
    );
  });
}

/** API copy only. The stored chat message stays the person's own words. */
export function withKeepReadOnLatestUserMessage<T extends { role: string; content: string }>(
  messages: T[],
  note: string
): T[] {
  if (!note.trim()) return messages;
  const next = messages.map((row) => ({ ...row }));
  for (let index = next.length - 1; index >= 0; index -= 1) {
    if (next[index].role !== "user") continue;
    next[index] = { ...next[index], content: `${next[index].content}${note}` };
    return next;
  }
  return next;
}
