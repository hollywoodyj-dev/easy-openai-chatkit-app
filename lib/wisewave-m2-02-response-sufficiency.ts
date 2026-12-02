/**
 * M2-02 response sufficiency — English presentation only.
 * Marker: m2_02_response_sufficiency_v1_local
 *
 * Replaces an empty acknowledgement with one later unit only when:
 * 1) explicit clarification/distinction ask + insufficient first sentence
 * 2) evidence fidelity (Founder lock, including relational distinction)
 * 3) standalone evaluateChatTurnSafety (no high suppress)
 *
 * Does not widen global paraphrase, Weak-Signal, or length caps.
 * Bounded checks are rejection rules — not a general semantic verifier.
 * Where fidelity cannot be established, reject promotion.
 */
import { evaluateChatTurnSafety, userAskedForDistinctionOrClarification } from "@/lib/wisewave-chat-turn-boundary";
import { replyHasEnterableQuestion } from "@/lib/wisewave-p1-turn-handoff";

const CONTENT_STOP = new Set([
  "a",
  "an",
  "the",
  "of",
  "to",
  "and",
  "or",
  "but",
  "in",
  "on",
  "for",
  "with",
  "that",
  "this",
  "it",
  "is",
  "was",
  "be",
  "am",
  "are",
  "i",
  "you",
  "my",
  "me",
  "your",
  "we",
  "our",
  "so",
  "if",
  "just",
  "not",
  "what",
  "when",
  "how",
  "who",
  "its",
  "im",
  "ive",
  "id",
  "dont",
  "doesnt",
  "didnt",
  "they",
  "them",
  "because",
  "making",
  "make",
  "choices",
  "choice",
  "between",
  "there",
  "theres",
]);

function normalizeLooseAscii(text: string): string {
  return (text || "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function contentWords(text: string): string[] {
  return normalizeLooseAscii(text)
    .split(" ")
    .filter((word) => word.length >= 4 && !CONTENT_STOP.has(word));
}

function contentBigrams(text: string): string[] {
  const words = contentWords(text);
  const grams: string[] = [];
  for (let i = 0; i < words.length - 1; i += 1) {
    grams.push(`${words[i]} ${words[i + 1]}`);
  }
  return grams;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Lexical evidence with light inflection (feel/feels). Not semantic synonymy. */
export function phrasePresentWithLightInflection(haystack: string, phrase: string): boolean {
  const h = normalizeLooseAscii(haystack);
  const p = normalizeLooseAscii(phrase);
  if (!p) return false;
  if (h.includes(p)) return true;
  const parts = p.split(" ").filter(Boolean);
  if (parts.length === 0) return false;
  const pattern = parts.map((w) => `${escapeRegExp(w)}s?`).join("\\s+");
  return new RegExp(`(?:^|\\s)${pattern}(?=\\s|$)`).test(` ${h} `);
}

export function isExplicitClarificationOrDistinctionAsk(userText: string): boolean {
  if (userAskedForDistinctionOrClarification(userText)) return true;
  const t = userText.trim();
  if (!t) return false;
  // Local sufficiency trigger only — does not change salvage / Weak-Signal globals.
  if (/\bdifference between\b/i.test(t)) return true;
  if (/\bdistinction\b/i.test(t) && /\b(help|see|clearer|clarify|explain|difference)\b/i.test(t)) {
    return true;
  }
  if (/\bhelp me see\b/i.test(t) && /\b(distinction|difference)\b/i.test(t)) return true;
  return false;
}

export function isInsufficientAcknowledgement(first: string, userText: string): boolean {
  const trimmed = (first || "").trim();
  if (!trimmed || trimmed.length > 80) return false;
  if (contentBigrams(userText).filter((g) => phrasePresentWithLightInflection(trimmed, g)).length >= 2) {
    return false;
  }
  if (replyHasEnterableQuestion(trimmed)) return false;
  return /^(yes|right|exactly|okay|ok)\b/i.test(trimmed) && /\b(distinction|difference|it)\b/i.test(trimmed);
}

/**
 * Pull the two sides of "difference between A and B" when present.
 * Returns null when the user did not name an explicit two-pole split this way.
 */
export function extractDifferenceBetweenPoles(userText: string): [string, string] | null {
  const lower = userText;
  const match = lower.match(/\bdifference between\s+(.+?)\s+and\s+(.+?)(?:[.!?]|$)/i);
  if (!match?.[1] || !match?.[2]) return null;
  const left = match[1].trim();
  const right = match[2].trim();
  if (left.length < 8 || right.length < 8) return null;
  return [left, right];
}

/** Count of user content bigrams present in sentence (same evidence style as empty-ack). */
export function countCarriedUserContentBigrams(userText: string, sentence: string): number {
  return contentBigrams(userText).filter((g) =>
    phrasePresentWithLightInflection(sentence, g)
  ).length;
}

/**
 * True when the first sentence already keeps a named side of an explicit
 * "difference between A and B" split. Uses existing polePreserved — not a second implementation.
 */
export function firstSentencePreservesNamedDistinctionSide(
  userText: string,
  first: string
): boolean {
  const poles = extractDifferenceBetweenPoles(userText);
  if (!poles) return false;
  return polePreserved(poles[0], first) || polePreserved(poles[1], first);
}

function polePreserved(pole: string, candidate: string): boolean {
  const grams = contentBigrams(pole);
  if (grams.length > 0) {
    if (grams.some((g) => phrasePresentWithLightInflection(candidate, g))) return true;
  }
  const words = contentWords(pole);
  if (words.length === 0) return false;
  const distinctive = words.filter((w) => w.length >= 6);
  const required = distinctive.length > 0 ? distinctive : words;
  return required.some((w) => phrasePresentWithLightInflection(candidate, w));
}

function userHasDurationEvidence(userText: string): boolean {
  return /\b(for years|for a long time|so long|for so long|years)\b/i.test(userText);
}

function candidateHasDurationClaim(candidate: string): boolean {
  return /\b(for a long time|for years|for so long|always been)\b/i.test(candidate);
}

/** Collapses a stated distinction into equivalence. */
function collapsesDistinctionRelationship(candidate: string): boolean {
  return (
    /\b(are|is|were|was)\s+(just\s+)?(really\s+)?(the\s+)?same(\s+thing)?\b/i.test(candidate) ||
    /\bamount to the same\b/i.test(candidate) ||
    /\bone and the same\b/i.test(candidate) ||
    /\bno (real |actual )?difference\b/i.test(candidate) ||
    /\bnot (really |actually )?different\b/i.test(candidate) ||
    /\bthere isn'?t (really |actually )?a difference\b/i.test(candidate)
  );
}

/** Unsupported causal claim about the person (bounded rejection — not a causal NLU). */
function hasUnsupportedCausation(candidate: string): boolean {
  return (
    /\bso your .{0,48} (was|is|were) inevitable\b/i.test(candidate) ||
    /\b(which is why|that(?:'s| is) why|this is why) you\b/i.test(candidate) ||
    /\btherefore you\b/i.test(candidate) ||
    /\bthat(?:'s| is) what (caused|made) you\b/i.test(candidate)
  );
}

/** Established psychological conclusion not owned as tentative by the user. */
function hasUnsupportedPsychConclusion(candidate: string): boolean {
  return (
    /\bunresolved (inner )?conflict\b/i.test(candidate) ||
    /\binner conflict\b/i.test(candidate) ||
    /\bthis is an? (unresolved|deep|core)\b/i.test(candidate) ||
    /\bcore wound\b/i.test(candidate) ||
    /\btrue motive\b/i.test(candidate) ||
    /\bdeep down\b/i.test(candidate) ||
    /\bunconsciously\b/i.test(candidate)
  );
}

/**
 * Distorts the distinction relationship without merely reversing presentation order.
 * Reverse order alone is allowed; treating order as the answer is not.
 */
function distortsDistinctionRelationship(candidate: string): boolean {
  return (
    /\bas if the order\b/i.test(candidate) ||
    /\border itself (were|was|is) the answer\b/i.test(candidate) ||
    /\bthe (real )?answer is (which|what) comes first\b/i.test(candidate)
  );
}

function strengthensTentativeToCertainty(userText: string, candidate: string): boolean {
  const tentative = /\b(i think|i guess|maybe|i'?m not sure|wasn'?t sure|hoping|not sure)\b/i.test(
    userText
  );
  if (!tentative) return false;
  return (
    /\b(you have (always )?been|you are (always )?confusing|you confuse|it is clear that you|you definitely|you clearly)\b/i.test(
      candidate
    ) ||
    /\bthose (two )?(are|were) (clearly )?the same\b/i.test(candidate) ||
    /\byour confusion was inevitable\b/i.test(candidate)
  );
}

function hasUnsupportedPersonalInterpretation(userText: string, candidate: string): boolean {
  const userNorm = normalizeLooseAscii(userText);
  const checks: RegExp[] = [
    /\bpartly chosen\b/i,
    /\bjust followed\b/i,
    /\bexpected choice\b/i,
    /\bcorrect (?:or )?expected\b/i,
    /\bpsychological\b/i,
  ];
  for (const re of checks) {
    if (!re.test(candidate)) continue;
    const snippet = candidate.match(re)?.[0] ?? "";
    if (snippet && userNorm.includes(normalizeLooseAscii(snippet))) continue;
    return true;
  }
  if (candidateHasDurationClaim(candidate) && !userHasDurationEvidence(userText)) {
    return true;
  }
  return false;
}

export type FidelityAssessment = {
  pass: boolean;
  reason:
    | "pass"
    | "missing_poles"
    | "pole_not_preserved"
    | "relational_collapse"
    | "unsupported_causation"
    | "unsupported_conclusion"
    | "relationship_distortion"
    | "unsupported_interpretation"
    | "certainty_strengthening"
    | "empty_candidate";
};

export function assessEvidenceFidelity(userText: string, candidate: string): FidelityAssessment {
  const text = (candidate || "").trim();
  if (!text) return { pass: false, reason: "empty_candidate" };
  if (collapsesDistinctionRelationship(text)) {
    return { pass: false, reason: "relational_collapse" };
  }
  if (hasUnsupportedCausation(text)) {
    return { pass: false, reason: "unsupported_causation" };
  }
  if (hasUnsupportedPsychConclusion(text)) {
    return { pass: false, reason: "unsupported_conclusion" };
  }
  if (distortsDistinctionRelationship(text)) {
    return { pass: false, reason: "relationship_distortion" };
  }
  if (strengthensTentativeToCertainty(userText, text)) {
    return { pass: false, reason: "certainty_strengthening" };
  }
  if (hasUnsupportedPersonalInterpretation(userText, text)) {
    return { pass: false, reason: "unsupported_interpretation" };
  }
  const poles = extractDifferenceBetweenPoles(userText);
  if (!poles) {
    // Without an explicit two-pole naming, this narrow branch cannot claim fidelity.
    return { pass: false, reason: "missing_poles" };
  }
  const [left, right] = poles;
  if (!polePreserved(left, text) || !polePreserved(right, text)) {
    return { pass: false, reason: "pole_not_preserved" };
  }
  return { pass: true, reason: "pass" };
}

/** Presentation gate used on clarification-empty-ack (fidelity + standalone safety). */
export function passesM202PresentationGates(userText: string, candidate: string): boolean {
  if (replyHasEnterableQuestion(candidate)) return false;
  if (!assessEvidenceFidelity(userText, candidate).pass) return false;
  return !evaluateChatTurnSafety({
    userMessage: userText,
    assistantMessage: candidate,
  }).shouldSuppress;
}

export function selectSufficientLaterUnit(params: {
  sentences: string[];
  userText: string;
  first: string;
}): string | null {
  if (!isExplicitClarificationOrDistinctionAsk(params.userText)) return null;
  if (!isInsufficientAcknowledgement(params.first, params.userText)) return null;

  let best: string | null = null;
  for (const sentence of params.sentences.slice(1)) {
    if (!passesM202PresentationGates(params.userText, sentence)) continue;
    if (!best || sentence.length < best.length) best = sentence;
  }
  return best;
}
