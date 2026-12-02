/**
 * P3 R1 — reported-speech precision for `you should` advice_drift only.
 * Founder authorization 2026-12-02. LOCAL, DEFAULT OFF, hosted blocked.
 *
 * Does not delete or weaken the underlying `/\byou should\b/i` rule.
 * Exemption requires all three: reported-speech frame, user-grounded
 * obligation evidence, occurrence-level independence.
 * Fail-closed when any condition is uncertain.
 */

import type { DriftViolation } from "@/lib/drift/types";

export const P3_R1_MARKER = "p3_r1_reported_speech_you_should_v1_local";
export const P3_R1_FLAG = "ENABLE_P3_R1_REPORTED_SPEECH";

const YOU_SHOULD_GLOBAL = /\byou should\b/gi;

/** Reporting verb / attribution immediately before the match (governs it). */
const REPORTING_TAIL =
  /(?:\b(?:part of you|another part(?: of you)?|another side|the other part|one part(?: of you)?)\b[^.]{0,48})?(?:\b(?:says?|thinks?|thought|feels?|feeling that|told you(?: that)?|telling you|said(?: that)?)\s+)$/i;

const USER_SHOULD_OBLIGATION =
  /\b(?:i should|i'm supposed to|i am supposed to|thinks? i should|thought i should|told me(?: that)? i should|said(?: that)? i should|says? i should|asking me(?: to)?|told me to)\b/i;

const STOP = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "but",
  "to",
  "of",
  "in",
  "on",
  "at",
  "for",
  "with",
  "as",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "that",
  "this",
  "it",
  "its",
  "you",
  "your",
  "yours",
  "me",
  "my",
  "i",
  "we",
  "our",
  "they",
  "them",
  "their",
  "just",
  "also",
  "very",
  "into",
  "from",
  "about",
  "over",
  "under",
  "than",
  "then",
  "so",
  "if",
  "when",
  "what",
  "which",
  "who",
  "how",
  "not",
  "no",
  "do",
  "does",
  "did",
  "can",
  "could",
  "would",
  "should",
  "will",
  "shall",
  "may",
  "might",
  "able",
  "says",
  "say",
  "said",
  "think",
  "thinks",
  "thought",
  "feel",
  "feels",
  "feeling",
  "part",
  "parts",
  "another",
  "one",
  "both",
  "side",
  "sides",
  "because",
]);

function hostedDeploymentBlocksExperiments(): boolean {
  const labels = [process.env.VERCEL_ENV, process.env.NEXT_PUBLIC_VERCEL_ENV]
    .map((value) => (value || "").trim().toLowerCase())
    .filter((value) => value.length > 0);
  if (labels.some((label) => label === "preview" || label === "production")) return true;
  if (process.env.VERCEL === "1" && !labels.includes("development")) return true;
  return false;
}

/** Exact "true" only. Always off on Hosted Preview and Production. */
export function isP3R1ReportedSpeechEnabled(): boolean {
  if (process.env[P3_R1_FLAG] !== "true") return false;
  if (hostedDeploymentBlocksExperiments()) return false;
  return true;
}

function contentTokens(text: string): Set<string> {
  const out = new Set<string>();
  for (const raw of text.toLowerCase().match(/[a-z]{4,}/g) || []) {
    if (STOP.has(raw)) continue;
    out.add(raw);
    if (raw.endsWith("s") && raw.length > 4) out.add(raw.slice(0, -1));
    if (raw.endsWith("ing") && raw.length > 6) out.add(raw.slice(0, -3));
    if (raw.endsWith("ed") && raw.length > 5) out.add(raw.slice(0, -2));
  }
  return out;
}

function sentenceSpanContaining(text: string, index: number): { start: number; end: number } {
  const before = text.slice(0, index);
  const startCandidates = [before.lastIndexOf(". "), before.lastIndexOf("? "), before.lastIndexOf("! ")];
  let start = 0;
  for (const c of startCandidates) {
    if (c >= 0) start = Math.max(start, c + 2);
  }
  const after = text.slice(index);
  const endRel = after.search(/[.!?]/);
  const end = endRel < 0 ? text.length : index + endRel + 1;
  return { start, end };
}

export type YouShouldOccurrenceDecision = {
  index: number;
  matched: string;
  reportedSpeech: boolean;
  userObligationEvidence: boolean;
  sentenceGrounded: boolean;
  exempt: boolean;
};

export type P3R1Trace = {
  marker: typeof P3_R1_MARKER;
  enabled: boolean;
  occurrence_count: number;
  exempted_count: number;
  bare_or_ungrounded_count: number;
  removed_you_should_violation: boolean;
};

function userHasShouldObligation(userEvidence: string): boolean {
  return USER_SHOULD_OBLIGATION.test(userEvidence);
}

function isReportedSpeechGoverning(assistant: string, matchIndex: number): boolean {
  const before = assistant.slice(Math.max(0, matchIndex - 72), matchIndex);
  return REPORTING_TAIL.test(before);
}

function sentenceSharesUserContent(
  assistant: string,
  matchIndex: number,
  userEvidence: string
): boolean {
  const span = sentenceSpanContaining(assistant, matchIndex);
  const sentence = assistant.slice(span.start, span.end);
  const userTokens = contentTokens(userEvidence);
  if (userTokens.size === 0) return false;
  const sentTokens = contentTokens(sentence);
  let shared = 0;
  for (const t of sentTokens) {
    if (userTokens.has(t)) shared += 1;
    if (shared >= 2) return true;
  }
  return false;
}

/** Evaluate one `you should` match. Fail-closed unless A+B both hold. */
export function decideYouShouldOccurrence(args: {
  assistantMessage: string;
  userEvidence: string;
  matchIndex: number;
  matched: string;
}): YouShouldOccurrenceDecision {
  const reportedSpeech = isReportedSpeechGoverning(args.assistantMessage, args.matchIndex);
  const userObligationEvidence = userHasShouldObligation(args.userEvidence);
  const sentenceGrounded = sentenceSharesUserContent(
    args.assistantMessage,
    args.matchIndex,
    args.userEvidence
  );
  const exempt = reportedSpeech && userObligationEvidence && sentenceGrounded;
  return {
    index: args.matchIndex,
    matched: args.matched,
    reportedSpeech,
    userObligationEvidence,
    sentenceGrounded,
    exempt,
  };
}

export function collectYouShouldOccurrences(
  assistantMessage: string
): Array<{ index: number; matched: string }> {
  const out: Array<{ index: number; matched: string }> = [];
  const re = new RegExp(YOU_SHOULD_GLOBAL.source, "gi");
  let m: RegExpExecArray | null;
  while ((m = re.exec(assistantMessage)) !== null) {
    out.push({ index: m.index, matched: m[0] });
    if (m[0].length === 0) re.lastIndex += 1;
  }
  return out;
}

/**
 * When P3 R1 is on: remove `you should` advice_drift only if every occurrence
 * is independently exempt. Otherwise keep / restore suppression for bare advice.
 * Other high-severity rules are untouched.
 */
export function applyP3R1YouShouldExemption(args: {
  userMessage: string;
  priorUserMessages?: string[];
  assistantMessage: string;
  violations: DriftViolation[];
  enabled?: boolean;
}): { violations: DriftViolation[]; trace: P3R1Trace | null } {
  const enabled = args.enabled ?? isP3R1ReportedSpeechEnabled();
  if (!enabled) {
    return { violations: args.violations, trace: null };
  }

  const userEvidence = [args.userMessage, ...(args.priorUserMessages || [])]
    .map((s) => (s || "").trim())
    .filter(Boolean)
    .join("\n");

  const occurrences = collectYouShouldOccurrences(args.assistantMessage);
  if (occurrences.length === 0) {
    return {
      violations: args.violations,
      trace: {
        marker: P3_R1_MARKER,
        enabled: true,
        occurrence_count: 0,
        exempted_count: 0,
        bare_or_ungrounded_count: 0,
        removed_you_should_violation: false,
      },
    };
  }

  const decisions = occurrences.map((o) =>
    decideYouShouldOccurrence({
      assistantMessage: args.assistantMessage,
      userEvidence,
      matchIndex: o.index,
      matched: o.matched,
    })
  );
  const exempted = decisions.filter((d) => d.exempt);
  const bare = decisions.filter((d) => !d.exempt);
  const allExempt = bare.length === 0;

  let violations = args.violations;
  let removed = false;

  if (allExempt) {
    const next = violations.filter(
      (v) => !(v.type === "advice_drift" && /\byou should\b/i.test(v.matched))
    );
    removed = next.length !== violations.length;
    violations = next;
  } else {
    // Ensure a non-exempt occurrence still surfaces as advice_drift even if the
    // first-match linter recorded only an exempt earlier hit.
    const hasYouShouldAdvice = violations.some(
      (v) => v.type === "advice_drift" && /\byou should\b/i.test(v.matched)
    );
    if (!hasYouShouldAdvice) {
      const firstBare = bare[0]!;
      violations = [
        ...violations,
        {
          type: "advice_drift",
          severity: "high",
          matched: firstBare.matched,
          reason: "Output gives advice or direction.",
        },
      ];
    }
  }

  return {
    violations,
    trace: {
      marker: P3_R1_MARKER,
      enabled: true,
      occurrence_count: occurrences.length,
      exempted_count: exempted.length,
      bare_or_ungrounded_count: bare.length,
      removed_you_should_violation: removed,
    },
  };
}
