/**
 * User-confirmed keeps for Wisewave 2.0.
 * A draft is not a saved line. Confirm, reject, and delete are separate.
 * This store is not Conversation, Message, Thread, or Insight continuity.
 */

export const WW_V2_KEEPS_BUILD_MARKER = "ww_v2_keeps_v1_internal";

export const WW_V2_INSIGHT_OFFER_EN = "Would you like to put what you\u2019ve noticed into words?";
export const WW_V2_INSIGHT_OFFER_ZH = "你想试着把刚才觉察到的事情整理成文字吗？";

export const WW_V2_INSIGHT_EMPTY_EN =
  "Nothing here yet. If something feels worth remembering, you can choose to save it.";
export const WW_V2_INSIGHT_EMPTY_ZH =
  "这里暂时还没有内容。如果有值得记住的觉察，你可以选择把它保存下来。";

export const WW_V2_DRAFT_DISCLAIMER_EN =
  "This is a possible reflection, not a fact about you. Keep, change, or leave it.";
export const WW_V2_DRAFT_DISCLAIMER_ZH =
  "这只是一种可能的理解，并不是对你的定论。你可以保留、修改，或不采用。";

export const WW_V2_THEMES_EMPTY_EN = "Your themes will appear here when you choose to add them.";
export const WW_V2_THEMES_EMPTY_ZH = "当你选择添加反思主题时，它们会出现在这里。";

export const WW_V2_AWARENESS_EMPTY_EN =
  "No awareness points saved yet. You can add one whenever something becomes clearer.";
export const WW_V2_AWARENESS_EMPTY_ZH =
  "你还没有保存觉察点。当某件事变得更清晰时，你可以随时记录。";

export type KeepKind = "insight" | "theme" | "awareness";
export type KeepStatus = "draft" | "confirmed" | "rejected";

export type KeepRow = {
  id: string;
  kind: KeepKind;
  status: KeepStatus;
  body: string;
  deletedAt: string | null;
};

export function keepCopy(wantsChinese: boolean) {
  return {
    insightOffer: wantsChinese ? WW_V2_INSIGHT_OFFER_ZH : WW_V2_INSIGHT_OFFER_EN,
    insightEmpty: wantsChinese ? WW_V2_INSIGHT_EMPTY_ZH : WW_V2_INSIGHT_EMPTY_EN,
    disclaimer: wantsChinese ? WW_V2_DRAFT_DISCLAIMER_ZH : WW_V2_DRAFT_DISCLAIMER_EN,
    themesEmpty: wantsChinese ? WW_V2_THEMES_EMPTY_ZH : WW_V2_THEMES_EMPTY_EN,
    awarenessEmpty: wantsChinese ? WW_V2_AWARENESS_EMPTY_ZH : WW_V2_AWARENESS_EMPTY_EN,
  };
}

export function isConfirmedSaved(row: KeepRow): boolean {
  return row.status === "confirmed" && row.deletedAt == null && row.body.trim().length > 0;
}

export function isOpenDraft(row: KeepRow): boolean {
  return row.status === "draft" && row.deletedAt == null;
}

export function visibleSaved(rows: KeepRow[], kind?: KeepKind): KeepRow[] {
  return rows.filter((row) => isConfirmedSaved(row) && (kind == null || row.kind === kind));
}

/** A draft request returns words. It does not write a confirmed keep. */
export function proposeInsightDraft(sourceText: string): { body: string; saved: false; disclaimerRequired: true } {
  const trimmed = sourceText.replace(/\s+/g, " ").trim().slice(0, 240);
  const body = trimmed.length > 0 ? trimmed : "";
  return { body, saved: false, disclaimerRequired: true };
}

const DIAGNOSIS_MARKERS = [
  "you are a",
  "you have anxiety",
  "you have depression",
  "diagnosis",
  "诊断",
  "你就是",
];

export function draftIsAdmissible(body: string): boolean {
  const text = body.trim().toLowerCase();
  if (!text || text.length > 500) return false;
  return !DIAGNOSIS_MARKERS.some((marker) => text.includes(marker));
}

export function insightDraftPrompt(sourceText: string, wantsChinese: boolean): string {
  const lang = wantsChinese ? "Chinese" : "English";
  return [
    "Write one short possible reflection in " + lang + ".",
    "Use only what the person said. Do not diagnose, label, or give advice.",
    "Do not say this is a fact about them. Do not save anything.",
    "Person's words:",
    sourceText.slice(0, 1200),
  ].join("\n");
}

export function confirmKeep(row: KeepRow, body: string): KeepRow {
  return { ...row, status: "confirmed", body: body.trim(), deletedAt: null };
}

export function rejectKeep(row: KeepRow): KeepRow {
  return { ...row, status: "rejected" };
}

export function deleteKeep(row: KeepRow, deletedAt: string): KeepRow {
  return { ...row, deletedAt };
}
