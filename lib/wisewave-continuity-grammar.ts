/**
 * Gate B-R BR-D2 — closed pronoun/verb agreement after "the user" → "you".
 * No grammar engine. Meaning/source fidelity preserved.
 */
export function repairYouPronounAgreement(text: string): string {
  return text
    .replace(/\byou benefits\b/gi, "you benefit")
    .replace(/\byou faces\b/gi, "you face")
    .replace(/\byou feels\b/gi, "you feel")
    .replace(/\byou needs\b/gi, "you need")
    .replace(/\byou remains\b/gi, "you remain")
    .replace(/\byou keeps\b/gi, "you keep");
}
