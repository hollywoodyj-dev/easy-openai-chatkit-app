import { describe, expect, it } from "vitest";
import {
  chatTurnDebugResponseAllowed,
  hardenChatTurnHttpBody,
  keepReadNeedsRefresh,
  safetyNoticeRequested,
} from "./wisewave-chat-turn-response";

describe("chat turn debug response gate", () => {
  const keys = ["WISEWAVE_TURN_DEBUG_RESPONSE", "VERCEL_ENV", "NEXT_PUBLIC_VERCEL_ENV", "VERCEL"] as const;
  const saved = Object.fromEntries(keys.map((key) => [key, process.env[key]]));

  function restore() {
    for (const key of keys) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  }

  it("stays closed unless the server flag is exactly 1 on a known local process", () => {
    delete process.env.VERCEL_ENV;
    delete process.env.NEXT_PUBLIC_VERCEL_ENV;
    delete process.env.VERCEL;
    delete process.env.WISEWAVE_TURN_DEBUG_RESPONSE;
    expect(chatTurnDebugResponseAllowed()).toBe(false);
    process.env.WISEWAVE_TURN_DEBUG_RESPONSE = "true";
    expect(chatTurnDebugResponseAllowed()).toBe(false);
    process.env.WISEWAVE_TURN_DEBUG_RESPONSE = "1";
    expect(chatTurnDebugResponseAllowed()).toBe(true);
    process.env.VERCEL_ENV = "preview";
    expect(chatTurnDebugResponseAllowed()).toBe(false);
    delete process.env.VERCEL_ENV;
    process.env.NEXT_PUBLIC_VERCEL_ENV = "production";
    expect(chatTurnDebugResponseAllowed()).toBe(false);
    delete process.env.NEXT_PUBLIC_VERCEL_ENV;
    process.env.VERCEL = "1";
    expect(chatTurnDebugResponseAllowed()).toBe(false);
    process.env.VERCEL_ENV = "development";
    expect(chatTurnDebugResponseAllowed()).toBe(true);
    restore();
  });

  it("drops diagnostic keys and keeps the two client fields", () => {
    delete process.env.WISEWAVE_TURN_DEBUG_RESPONSE;
    const visible = hardenChatTurnHttpBody({
      assistant_message: "Hearing someone means taking in what they mean.",
      debug_response_governance_trace: ["final_emission"],
      debug: { layers: { D_reflection: true } },
      keep_read: "deleted",
      safety_handling: true,
    });
    expect(visible.assistant_message).toBe("Hearing someone means taking in what they mean.");
    expect(visible.keep_read).toBe("deleted");
    expect(visible.safety_handling).toBe(true);
    expect(JSON.stringify(visible)).not.toContain("debug_");
    expect("debug" in visible).toBe(false);
    expect(keepReadNeedsRefresh("mismatch")).toBe(true);
    expect(keepReadNeedsRefresh("deleted")).toBe(true);
    expect(keepReadNeedsRefresh("blocked")).toBe(false);
    expect(keepReadNeedsRefresh(undefined)).toBe(false);
    expect(safetyNoticeRequested(true)).toBe(true);
    expect(safetyNoticeRequested(false)).toBe(false);
    expect(safetyNoticeRequested("safety")).toBe(false);
    restore();
  });
});
