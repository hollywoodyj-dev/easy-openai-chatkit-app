import { afterEach, describe, expect, it } from "vitest";
import { trustedUserIdFromBearer } from "./chat-identity";
import {
  addKeepToConversation,
  closedKeepRead,
  decideKeepRead,
  withKeepReadOnLatestUserMessage,
  hashKeepBody,
  judgeConsumedPermit,
  keepReadCopy,
  keepReadEntryVisible,
  KEEP_HISTORY_UNTRUSTED,
  keepHistoryAccess,
  visibleKeepHistoryRows,
  keepReadSentFragment,
  keepReadStale,
  openSavedReflections,
  removeKeepPermission,
  resolveWwV2KeepReadEnablement,
  selectKeep,
  WW_V2_KEEP_READ,
} from "./wisewave-v2-keep-read";

const KEYS = [
  "ENABLE_WW_V2_KEEP_READ",
  "ENABLE_WW_V2_SPACES",
  "WW_V2_SPACES_ALLOW_HOSTED_PREVIEW",
  "VERCEL_ENV",
  "NEXT_PUBLIC_VERCEL_ENV",
] as const;

const prior = new Map<string, string | undefined>(KEYS.map((key) => [key, process.env[key]]));

afterEach(() => {
  for (const key of KEYS) {
    const value = prior.get(key);
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe("selected keep read", () => {
  it("uses the locked lines", () => {
    expect(keepReadCopy(false).entry).toBe(WW_V2_KEEP_READ.entryEn);
    expect(keepReadCopy(false).notice).toBe(WW_V2_KEEP_READ.noticeEn);
    expect(keepReadCopy(false).add).toBe("Add to this conversation");
    expect(keepReadCopy(true).entry).toBe("引用一条已保存的反思");
    expect(keepReadCopy(true).add).toBe("加入本次对话");
    expect(keepReadCopy(false).notice).toContain("The words shown here are the words that are sent");
    expect(keepReadCopy(false).notice).toContain("Each later ordinary message");
    expect(keepReadCopy(false).notice).toContain("standard abuse-monitoring retention");
    expect(keepReadCopy(true).notice).toContain("显示出来的文字就是发出去的文字");
    expect(keepReadCopy(true).notice).toContain("每一条普通消息都会再发送一次");
    expect(keepReadCopy(true).removed).toContain("不会撤回已经发出的内容");
    expect(keepReadCopy(false).removed).toContain("does not unsend");
  });

  it("shows the entry only in Stage 2 when a saved Keep exists", () => {
    expect(keepReadEntryVisible({ section: 2, spacesOn: true, savedCount: 1 })).toBe(true);
    expect(keepReadEntryVisible({ section: 2, spacesOn: true, savedCount: 0 })).toBe(false);
    expect(keepReadEntryVisible({ section: 1, spacesOn: true, savedCount: 2 })).toBe(false);
    expect(keepReadEntryVisible({ section: 3, spacesOn: true, savedCount: 2 })).toBe(false);
    expect(keepReadEntryVisible({ section: 2, spacesOn: false, savedCount: 2 })).toBe(false);
  });

  it("adds one reviewed Keep to this conversation and keeps that choice", () => {
    const listed = openSavedReflections(closedKeepRead());
    const selected = selectKeep(listed, "keep-1");
    expect(selected.phase).toBe("review");
    expect(addKeepToConversation(listed, "conversation-1", "permit-1").phase).toBe("list");
    const added = addKeepToConversation(selected, "conversation-1", "permit-1");
    expect(added).toEqual({
      phase: "added",
      keepId: "keep-1",
      conversationId: "conversation-1",
      permitId: "permit-1",
    });
    expect(added.phase).toBe("added");
    expect(removeKeepPermission(added).phase).toBe("removed");
  });

  it("drops the attachment when it is removed, and another Keep still has to be reviewed", () => {
    const added = addKeepToConversation(
      selectKeep(openSavedReflections(closedKeepRead()), "keep-1"),
      "conversation-1",
      "permit-1"
    );
    expect(removeKeepPermission(added).phase).toBe("removed");
    const changed = selectKeep(openSavedReflections(added), "keep-2");
    expect(changed.phase).toBe("review");
    expect(changed.keepId).toBe("keep-2");
    expect(changed.permitId).toBe("permit-1");
    expect(addKeepToConversation(changed, "conversation-1", "permit-2").keepId).toBe("keep-2");
    expect(keepReadStale("keep-1").phase).toBe("review");
  });

  it("attaches one confirmed Keep only when the local gate is open and safety is quiet", () => {
    const keep = { status: "confirmed", body: "A line I chose to save." };
    expect(decideKeepRead({ requestedId: "", enabled: true, safety: false, keep }).outcome).toBe("absent");
    expect(decideKeepRead({ requestedId: "keep-1", enabled: false, safety: false, keep }).outcome).toBe("blocked");
    expect(decideKeepRead({ requestedId: "keep-1", enabled: true, safety: true, keep }).outcome).toBe(
      "safety_suppressed"
    );
    expect(decideKeepRead({ requestedId: "keep-1", enabled: true, safety: false, keep: null }).outcome).toBe(
      "not_owned"
    );
    expect(
      decideKeepRead({
        requestedId: "keep-1",
        enabled: true,
        safety: false,
        keep: { status: "draft", body: "not saved" },
      }).outcome
    ).toBe("not_owned");
    const attached = decideKeepRead({ requestedId: "keep-1", enabled: true, safety: false, keep });
    expect(attached.outcome).toBe("attached");
    expect(attached.appendix).toContain("A line I chose to save.");
    expect(attached.appendix).toContain("this conversation");
    expect(attached.appendix).toContain("Later replies may continue to use it");
    expect(attached.appendix).toContain("Do not say that no reflection was added");
    const hash = hashKeepBody(keep.body);
    expect(
      judgeConsumedPermit({
        consumed: { keepId: "keep-1", bodySha256: hash },
        keep: { id: "keep-1", status: "confirmed", body: keep.body },
      })
    ).toBe("ok");
    expect(judgeConsumedPermit({ consumed: null, keep: { id: "keep-1", status: "confirmed", body: keep.body } })).toBe(
      "replayed"
    );
    expect(
      judgeConsumedPermit({
        consumed: { keepId: "keep-1", bodySha256: hash },
        keep: null,
      })
    ).toBe("deleted");
    expect(
      judgeConsumedPermit({
        consumed: { keepId: "keep-1", bodySha256: hash },
        keep: { id: "keep-1", status: "confirmed", body: "edited" },
      })
    ).toBe("mismatch");
    const turns = withKeepReadOnLatestUserMessage(
      [
        { role: "assistant", content: "Earlier reply" },
        { role: "user", content: "What am I noticing now?" },
      ],
      attached.appendix
    );
    expect(turns).toHaveLength(2);
    expect(turns[0].content).toBe("Earlier reply");
    expect(turns[1].content).toContain("What am I noticing now?");
    expect(turns[1].content).toContain("A line I chose to save.");
    const shown = `  ${"n".repeat(2001)}  `;
    const exact = decideKeepRead({
      requestedId: "keep-1",
      enabled: true,
      safety: false,
      keep: { status: "confirmed", body: shown },
    });
    expect(keepReadSentFragment(shown)).toBe(shown);
    expect(exact.appendix.endsWith(shown)).toBe(true);
    expect(hashKeepBody(shown)).toBe(hashKeepBody(keepReadSentFragment(shown)));
  });

  it("stays off on preview and production", () => {
    delete process.env.ENABLE_WW_V2_KEEP_READ;
    process.env.ENABLE_WW_V2_SPACES = "1";
    expect(resolveWwV2KeepReadEnablement().enabled).toBe(false);
    process.env.ENABLE_WW_V2_KEEP_READ = "1";
    process.env.VERCEL_ENV = "preview";
    expect(resolveWwV2KeepReadEnablement().enabled).toBe(false);
    process.env.VERCEL_ENV = "production";
    expect(resolveWwV2KeepReadEnablement().enabled).toBe(false);
    delete process.env.VERCEL_ENV;
    delete process.env.NEXT_PUBLIC_VERCEL_ENV;
    expect(resolveWwV2KeepReadEnablement().enabled).toBe(true);
  });

  it("guards a conversation that has ever had a Keep permit", () => {
    expect(KEEP_HISTORY_UNTRUSTED).toBe("keep_history_untrusted");
    expect(
      keepHistoryAccess({ permitExists: false, bearerUserId: null, ownerId: "owner" })
    ).toBe("open");
    expect(
      keepHistoryAccess({ permitExists: true, bearerUserId: "owner", ownerId: "owner" })
    ).toBe("allow");
    expect(
      keepHistoryAccess({ permitExists: true, bearerUserId: null, ownerId: "owner" })
    ).toBe("deny");
    expect(
      keepHistoryAccess({ permitExists: true, bearerUserId: "other", ownerId: "owner" })
    ).toBe("deny");
    expect(
      keepHistoryAccess({ permitExists: true, bearerUserId: "owner", ownerId: null })
    ).toBe("deny");
  });

  it("hides a guarded session from every caller except the owner bearer", () => {
    const rows = [{ id: "open-chat" }, { id: "guarded-chat" }];
    const guarded = new Map([["guarded-chat", "owner"]]);
    expect(visibleKeepHistoryRows(rows, guarded, null).map((row) => row.id)).toEqual(["open-chat"]);
    expect(visibleKeepHistoryRows(rows, guarded, "other").map((row) => row.id)).toEqual(["open-chat"]);
    expect(visibleKeepHistoryRows(rows, guarded, "owner").map((row) => row.id)).toEqual([
      "open-chat",
      "guarded-chat",
    ]);
    expect(visibleKeepHistoryRows(rows, new Map(), null).map((row) => row.id)).toEqual([
      "open-chat",
      "guarded-chat",
    ]);
  });

  it("does not treat a cookie as a Keep identity", () => {
    const cookieOnly = new Request("https://wisewave.local/api/chat/ww-v2/keeps", {
      headers: { cookie: "chatkit_session_id=someone-else" },
    });
    expect(trustedUserIdFromBearer(cookieOnly)).toBeNull();
    const invalidBearer = new Request("https://wisewave.local/api/chat/ww-v2/keep-read", {
      headers: {
        cookie: "chatkit_session_id=someone-else",
        authorization: "Bearer not-a-token",
      },
    });
    expect(trustedUserIdFromBearer(invalidBearer)).toBeNull();
  });
});
