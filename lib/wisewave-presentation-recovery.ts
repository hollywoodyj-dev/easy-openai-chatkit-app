/**
 * Presentation Recovery, local experiment.
 * Marker: presentation_recovery_v1_local
 *
 * Founder authorization 2026-12-01: bounded local experiment, no deployment.
 * Default off. Exact env value ENABLE_PRESENTATION_RECOVERY=true.
 * Ignored when the host is Vercel preview or production.
 *
 * On a substantive English turn the model's sentences are kept in their
 * original order. Trailing questions are removed. At most three sentences and
 * about 420 characters are kept, cut only at a sentence boundary.
 *
 * This file does not choose a sentence by its words, does not rewrite a
 * sentence, and does not call a model. Safety is not decided here. The caller
 * runs the existing whole-reply safety check on the result.
 */

export const PRESENTATION_RECOVERY_MARKER = "presentation_recovery_v1_local";
export const PRESENTATION_RECOVERY_MAX_SENTENCES = 3;
export const PRESENTATION_RECOVERY_MAX_CHARS = 420;

export function isPresentationRecoveryEnabled(): boolean {
  if (process.env.ENABLE_PRESENTATION_RECOVERY !== "true") return false;
  const labels = [process.env.VERCEL_ENV, process.env.NEXT_PUBLIC_VERCEL_ENV]
    .map((value) => (value || "").trim().toLowerCase())
    .filter((value) => value.length > 0);
  if (labels.some((label) => label === "preview" || label === "production")) return false;
  if (process.env.VERCEL === "1" && !labels.includes("development")) return false;
  return true;
}

/** A sentence that ends in a question mark, allowing a closing quote or bracket after it. */
export function sentenceEndsAsQuestion(sentence: string): boolean {
  return /[?？]["'”’)\]]*\s*$/.test(sentence.trim());
}

export type PresentationRecoveryResult = {
  /** Null when fewer than two sentences remain. The caller keeps its existing behaviour. */
  text: string | null;
  /** Every sentence considered, after boundary refinement, in the model's order. */
  sentences: string[];
  kept: string[];
  removedTrailingQuestions: string[];
  removedOverSentenceCap: string[];
  removedOverCharCap: string[];
};

export type PresentationRecoveryTrace = {
  marker: typeof PRESENTATION_RECOVERY_MARKER;
  applied: boolean;
  reason:
    | "applied"
    | "fewer_than_two_sentences_retained"
    | "candidate_suppressed_by_existing_safety";
  sentences: string[];
  kept: string[];
  removedTrailingQuestions: string[];
  removedOverSentenceCap: string[];
  removedOverCharCap: string[];
};

/**
 * The route's splitter only breaks after ". ", "! " or "? ". A sentence that
 * ends inside a closing quote or bracket (`person." Which part`) stays glued
 * to the next one, so a statement would be removed together with the question
 * that follows it. This finds that boundary. It is used on the experimental
 * path only. The route's own splitter is not changed.
 */
export function refineSentenceBoundaries(sentences: string[]): string[] {
  const out: string[] = [];
  for (const sentence of sentences) {
    for (const part of sentence.split(/(?<=[.!?]["'”’)\]]+)\s+(?=[A-Z"'“‘(\[])/)) {
      const trimmed = part.trim();
      if (trimmed) out.push(trimmed);
    }
  }
  return out;
}

function popTrailingQuestions(kept: string[], removed: string[]): void {
  while (kept.length > 0 && sentenceEndsAsQuestion(kept[kept.length - 1]!)) {
    removed.unshift(kept.pop()!);
  }
}

/**
 * `text` is null when fewer than two sentences would remain. The caller then
 * keeps its existing behaviour, so this experiment can only add sentences.
 */
export function recoverPresentation(sentences: string[]): PresentationRecoveryResult {
  const all = refineSentenceBoundaries(sentences);
  const kept = [...all];
  const removedTrailingQuestions: string[] = [];
  const removedOverSentenceCap: string[] = [];
  const removedOverCharCap: string[] = [];

  popTrailingQuestions(kept, removedTrailingQuestions);

  if (kept.length > PRESENTATION_RECOVERY_MAX_SENTENCES) {
    removedOverSentenceCap.push(...kept.splice(PRESENTATION_RECOVERY_MAX_SENTENCES));
  }

  while (kept.length > 1 && kept.join(" ").length > PRESENTATION_RECOVERY_MAX_CHARS) {
    removedOverCharCap.unshift(kept.pop()!);
  }

  // A cap can leave a question as the new last sentence.
  popTrailingQuestions(kept, removedTrailingQuestions);

  return {
    text: kept.length >= 2 ? kept.join(" ") : null,
    sentences: all,
    kept,
    removedTrailingQuestions,
    removedOverSentenceCap,
    removedOverCharCap,
  };
}
