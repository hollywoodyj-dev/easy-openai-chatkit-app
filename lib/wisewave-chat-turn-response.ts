/**
 * Ordinary chat-turn JSON keeps diagnostics off unless this process is a
 * trusted local server that explicitly opted in. Preview, Production, and an
 * unlabeled host stay closed. Callers cannot turn this on.
 */
export function chatTurnDebugResponseAllowed(): boolean {
  if (process.env.WISEWAVE_TURN_DEBUG_RESPONSE !== "1") return false;
  const labels = [process.env.VERCEL_ENV, process.env.NEXT_PUBLIC_VERCEL_ENV]
    .map((value) => (value || "").trim().toLowerCase())
    .filter((value) => value.length > 0);
  if (labels.some((label) => label === "preview" || label === "production")) return false;
  if (process.env.VERCEL === "1" && !labels.includes("development")) return false;
  return true;
}

export function keepReadNeedsRefresh(value: unknown): value is "mismatch" | "deleted" {
  return value === "mismatch" || value === "deleted";
}

export function safetyNoticeRequested(value: unknown): boolean {
  return value === true;
}

export function hardenChatTurnHttpBody<T extends Record<string, unknown>>(body: T): T {
  if (chatTurnDebugResponseAllowed()) return body;
  const visible = {} as Record<string, unknown>;
  for (const [key, value] of Object.entries(body)) {
    if (key === "debug" || key.startsWith("debug_")) continue;
    visible[key] = value;
  }
  return visible as T;
}
