/**
 * Wisewave 2.0 spaces — Stage 2 and Stage 3 tools.
 * Founder 2026-10-26: continue after Stage 1. Flags default off.
 * Production hard-blocked. Existing PayPal / iOS / Google subscriptions
 * do not open these spaces. Paid stage does not change the voice.
 * Experience lock: docs/qa/WISEWAVE_2_0_EXPERIENCE_LANGUAGE_LOCK_v1_2026-10-26.md
 */

export const WW_V2_SPACES_BUILD_MARKER = "ww_v2_spaces_v1_internal";

export const WW_V2_SPACES_LINE_EN = "Three ways to reflect. One space that remains yours.";
export const WW_V2_SPACES_LINE_ZH = "三种反思方式，同一个属于你的空间。";

export const WW_V2_STAGE2_PERSPECTIVE_EN = "Try another perspective.";
export const WW_V2_STAGE2_PERSPECTIVE_ZH = "试着换个角度看看。";

export const WW_V2_STAGE3_ENTRY_EN = "Explore different ways of seeing.";
export const WW_V2_STAGE3_ENTRY_ZH = "探索不同的看待方式。";

export const WW_V2_STAGE3_LEAVE_EN = "Back to our conversation.";
export const WW_V2_STAGE3_LEAVE_ZH = "回到刚才的对话。";

export const WW_V2_STAGE3_PERSPECTIVES = [
  {
    id: "another-assumption",
    enTitle: "Another Assumption",
    zhTitle: "另一种假设",
    en: "What else might be true here?",
    zh: "除了现在的想法，还有什么其他可能？",
  },
  {
    id: "different-interpretation",
    enTitle: "A Different Interpretation",
    zhTitle: "一种不同的理解",
    en: "How might someone else understand this situation?",
    zh: "其他人可能会怎样理解这件事？",
  },
  {
    id: "wider-context",
    enTitle: "A Wider Context",
    zhTitle: "更大的背景",
    en: "What might change if you looked at the bigger picture?",
    zh: "如果把视野放大一些，你可能会看见什么不同？",
  },
  {
    id: "different-timeframe",
    enTitle: "A Different Timeframe",
    zhTitle: "另一个时间点",
    en: "How might this look from another point in time?",
    zh: "如果换一个时间点回看，这件事可能会有什么不同？",
  },
] as const;

export type Stage3PerspectiveId = (typeof WW_V2_STAGE3_PERSPECTIVES)[number]["id"];

export type WwV2Stage = 1 | 2 | 3;

function envFlagTruthy(raw: string | undefined): boolean {
  const v = raw?.trim().toLowerCase();
  return v === "true" || v === "1" || v === "yes";
}

function hostedBlock(flagSet: boolean, allowPreview: boolean, allowProduction: boolean) {
  const vercelEnv =
    process.env.NEXT_PUBLIC_VERCEL_ENV?.trim() ||
    process.env.VERCEL_ENV?.trim() ||
    null;
  const blockedOnProduction = vercelEnv === "production" && !allowProduction;
  const blockedOnPreview = vercelEnv === "preview" && !allowPreview;
  return {
    vercelEnv,
    blockedOnProduction,
    blockedOnPreview,
    enabled: flagSet && !blockedOnProduction && !blockedOnPreview,
  };
}

export function resolveWwV2SpacesClientEnablement() {
  const flagSet = envFlagTruthy(process.env.NEXT_PUBLIC_ENABLE_WW_V2_SPACES);
  const allowHostedPreviewSet = envFlagTruthy(
    process.env.NEXT_PUBLIC_WW_V2_SPACES_ALLOW_HOSTED_PREVIEW
  );
  const gate = hostedBlock(flagSet, allowHostedPreviewSet, false);
  return { ...gate, flagSet, allowHostedPreviewSet, blockedOnHosted: !gate.enabled && flagSet };
}

export function isWwV2SpacesClientEnabled(): boolean {
  return resolveWwV2SpacesClientEnablement().enabled;
}

/** Server routes. Production stays off even if the client flag is present. */
export function resolveWwV2SpacesServerEnablement() {
  const flagSet = envFlagTruthy(process.env.ENABLE_WW_V2_SPACES);
  const allowHostedPreviewSet = envFlagTruthy(process.env.WW_V2_SPACES_ALLOW_HOSTED_PREVIEW);
  const gate = hostedBlock(flagSet, allowHostedPreviewSet, false);
  return { ...gate, flagSet, allowHostedPreviewSet };
}

/**
 * Local-only stage so the save and perspective tools can be tried
 * before PayPal plan IDs exist. Ignored on Preview and Production.
 */
export function resolveLocalStageOverride(): WwV2Stage | null {
  const vercelEnv = process.env.VERCEL_ENV?.trim() || process.env.NEXT_PUBLIC_VERCEL_ENV?.trim();
  if (vercelEnv === "preview" || vercelEnv === "production") return null;
  const raw = process.env.WW_V2_LOCAL_STAGE?.trim();
  if (raw === "2") return 2;
  if (raw === "3") return 3;
  return null;
}

/** Current PayPal, App Store, and Google Play plans are not these spaces. */
export function stageFromLegacySubscription(
  _plan: "monthly" | "yearly" | string | null | undefined
): null {
  return null;
}

export function paidStageChangesVoice(_stage: WwV2Stage): false {
  return false;
}

export function resolveEffectiveStage(grantStage: number | null | undefined): WwV2Stage {
  const local = resolveLocalStageOverride();
  const grant = grantStage === 2 || grantStage === 3 ? grantStage : null;
  const stage = grant ?? local ?? 1;
  return stage;
}

export function canUseStage2Tools(stage: WwV2Stage): boolean {
  return stage === 2 || stage === 3;
}

export function canUseStage3Perspectives(stage: WwV2Stage): boolean {
  return stage === 3;
}

export const WW_V2_SECTIONS = [
  { id: 1, en: "Learn to Reflect", zh: "\u5b66\u4e60\u53cd\u601d" },
  { id: 2, en: "Deepen Your Practice", zh: "\u6df1\u5316\u7ec3\u4e60" },
  { id: 3, en: "Expand Your Seeing", zh: "\u6269\u5c55\u770b\u89c1" },
] as const;

export type WwV2SectionId = (typeof WW_V2_SECTIONS)[number]["id"];

export function parseStoredSection(raw: string | null | undefined): WwV2SectionId | null {
  if (raw === "1") return 1;
  if (raw === "2") return 2;
  if (raw === "3") return 3;
  return null;
}

export const WW_V2_SECTION_STORAGE_KEY = "ww_v2_section";

/** Landing chooser. The three sections are chosen here, then chat stays in that section. */
export const WW_V2_SPACES_PATH = "/spaces";

export function sectionChatPath(section: WwV2SectionId): string {
  return `/chat?section=${section}`;
}

/** Founder 2026-10-26: payment waits until the three sections work. */
export function paymentSkipped(): true {
  return true;
}

export function sectionLabels(wantsChinese: boolean): Array<{ id: WwV2SectionId; label: string }> {
  return WW_V2_SECTIONS.map((row) => ({
    id: row.id,
    label: wantsChinese ? row.zh : row.en,
  }));
}

export function toolsForSection(section: WwV2SectionId | null): {
  starters: boolean;
  keeps: boolean;
  onePerspective: boolean;
  fourPerspectives: boolean;
} {
  return {
    starters: section === 1,
    keeps: section === 2,
    onePerspective: section === 2,
    fourPerspectives: section === 3,
  };
}

/** While payment is skipped, an open spaces flag can save without a paid grant. */
export function keepsAllowed(args: { spacesEnabled: boolean; stage: WwV2Stage }): boolean {
  if (args.spacesEnabled && paymentSkipped()) return true;
  return canUseStage2Tools(args.stage);
}

export function shouldShowWwV2Spaces(args: { enabled: boolean }): boolean {
  return args.enabled;
}

export function stage2PerspectiveLine(wantsChinese: boolean): string {
  return wantsChinese ? WW_V2_STAGE2_PERSPECTIVE_ZH : WW_V2_STAGE2_PERSPECTIVE_EN;
}

export function stage3Perspectives(wantsChinese: boolean): Array<{ id: Stage3PerspectiveId; title: string; text: string }> {
  return WW_V2_STAGE3_PERSPECTIVES.map((row) => ({
    id: row.id,
    title: wantsChinese ? row.zhTitle : row.enTitle,
    text: wantsChinese ? row.zh : row.en,
  }));
}

/** One optional line. It does not open the four Stage 3 choices. */
export function applyStage2Perspective(wantsChinese: boolean): { composer: string; send: false; sequence: false } {
  return { composer: stage2PerspectiveLine(wantsChinese), send: false, sequence: false };
}

export function applyStage3Perspective(
  id: Stage3PerspectiveId,
  wantsChinese: boolean
): { composer: string; send: false } | null {
  const row = WW_V2_STAGE3_PERSPECTIVES.find((item) => item.id === id);
  if (!row) return null;
  return { composer: wantsChinese ? row.zh : row.en, send: false };
}

export function leaveStage3Exploration(): { eraseConversation: false; composer: "" } {
  return { eraseConversation: false, composer: "" };
}
