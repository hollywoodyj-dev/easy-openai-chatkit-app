/**
 * Gate B-R BR-D1 — Quiet Completion must not become continuity-eligible
 * personal pattern. Visible Quiet Completion reply is unchanged elsewhere.
 *
 * Founder AUTHORIZE NARROW LOCAL REMEDIATION 2026-12-02.
 * Tree: quiet-only generic pause/leave ≠ continuity-eligible.
 */

const EN_QUIET =
  /\b(enough for now|leave it here|leave it there|want to pause here|stop here|that'?s enough)\b/i;
const ZH_QUIET = /(先这样|停在这里|就到这里|先停|不想再|到这里吧)/;

/** User turn shaped as quiet / leave / pause completion (EN or ZH). */
export function isQuietCompletionUserMessage(message: string): boolean {
  const t = (message || "").trim();
  if (!t) return false;
  if (t.length > 220) return false;
  if (EN_QUIET.test(t)) return true;
  if (ZH_QUIET.test(t)) return true;
  return false;
}
