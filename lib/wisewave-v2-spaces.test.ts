import { afterEach, describe, expect, it } from "vitest";
import {
  applyStage2Perspective,
  applyStage3Perspective,
  canUseStage2Tools,
  canUseStage3Perspectives,
  keepsAllowed,
  leaveStage3Exploration,
  paidStageChangesVoice,
  parseStoredSection,
  sectionChatPath,
  paymentSkipped,
  resolveEffectiveStage,
  resolveLocalStageOverride,
  resolveWwV2SpacesClientEnablement,
  resolveWwV2SpacesServerEnablement,
  stage3Perspectives,
  stageFromLegacySubscription,
  toolsForSection,
  WW_V2_STAGE3_PERSPECTIVES,
} from "./wisewave-v2-spaces";
import {
  confirmKeep,
  deleteKeep,
  draftIsAdmissible,
  isConfirmedSaved,
  isOpenDraft,
  keepCopy,
  proposeInsightDraft,
  rejectKeep,
  visibleSaved,
  WW_V2_DRAFT_DISCLAIMER_EN,
  WW_V2_DRAFT_DISCLAIMER_ZH,
} from "./wisewave-v2-keeps";
import {
  evaluateBillingReadiness,
  isWwV2PaypalPlan,
  stageForPaypalPlan,
  WW_V2_STAGE2_PRICE_USD,
  WW_V2_STAGE3_PRICE_USD,
} from "./wisewave-v2-billing";

const KEYS = [
  "NEXT_PUBLIC_ENABLE_WW_V2_SPACES",
  "NEXT_PUBLIC_WW_V2_SPACES_ALLOW_HOSTED_PREVIEW",
  "ENABLE_WW_V2_SPACES",
  "WW_V2_SPACES_ALLOW_HOSTED_PREVIEW",
  "NEXT_PUBLIC_VERCEL_ENV",
  "VERCEL_ENV",
  "WW_V2_LOCAL_STAGE",
  "ENABLE_WW_V2_BILLING",
  "WW_V2_BILLING_ALLOW_PRODUCTION",
  "WW_V2_PAYPAL_PLAN_STAGE2",
  "WW_V2_PAYPAL_PLAN_STAGE3",
  "NEXT_PUBLIC_PAYPAL_MONTHLY_PLAN_ID",
  "NEXT_PUBLIC_PAYPAL_YEARLY_PLAN_ID",
] as const;

const original: Record<string, string | undefined> = Object.fromEntries(
  KEYS.map((key) => [key, process.env[key]])
);

describe("Wisewave 2.0 spaces, keeps, billing", () => {
  afterEach(() => {
    for (const key of KEYS) {
      if (original[key] === undefined) delete process.env[key];
      else process.env[key] = original[key];
    }
  });

  it("spaces stay off by default and on production", () => {
    delete process.env.NEXT_PUBLIC_ENABLE_WW_V2_SPACES;
    expect(resolveWwV2SpacesClientEnablement().enabled).toBe(false);
    process.env.NEXT_PUBLIC_ENABLE_WW_V2_SPACES = "1";
    process.env.VERCEL_ENV = "production";
    process.env.NEXT_PUBLIC_VERCEL_ENV = "production";
    expect(resolveWwV2SpacesClientEnablement().enabled).toBe(false);
  });

  it("hosted preview stays off until the allow key is set", () => {
    process.env.VERCEL_ENV = "preview";
    process.env.NEXT_PUBLIC_VERCEL_ENV = "preview";
    process.env.NEXT_PUBLIC_ENABLE_WW_V2_SPACES = "1";
    process.env.ENABLE_WW_V2_SPACES = "1";
    delete process.env.NEXT_PUBLIC_WW_V2_SPACES_ALLOW_HOSTED_PREVIEW;
    delete process.env.WW_V2_SPACES_ALLOW_HOSTED_PREVIEW;
    expect(resolveWwV2SpacesClientEnablement().enabled).toBe(false);
    expect(resolveWwV2SpacesServerEnablement().enabled).toBe(false);
    process.env.NEXT_PUBLIC_WW_V2_SPACES_ALLOW_HOSTED_PREVIEW = "1";
    process.env.WW_V2_SPACES_ALLOW_HOSTED_PREVIEW = "1";
    expect(resolveWwV2SpacesClientEnablement().enabled).toBe(true);
    expect(resolveWwV2SpacesServerEnablement().enabled).toBe(true);
  });

  it("local spaces flag can turn the tools on", () => {
    delete process.env.VERCEL_ENV;
    delete process.env.NEXT_PUBLIC_VERCEL_ENV;
    process.env.NEXT_PUBLIC_ENABLE_WW_V2_SPACES = "1";
    expect(resolveWwV2SpacesClientEnablement().enabled).toBe(true);
  });

  it("a click opens that section without a payment grant", () => {
    expect(toolsForSection(null)).toEqual({
      starters: false,
      keeps: false,
      onePerspective: false,
      fourPerspectives: false,
    });
    expect(toolsForSection(1).starters).toBe(true);
    expect(toolsForSection(1).keeps).toBe(false);
    expect(toolsForSection(2)).toMatchObject({ keeps: true, fourPerspectives: false });
    expect(toolsForSection(3)).toMatchObject({ keeps: false, fourPerspectives: true, starters: false });
    expect(keepsAllowed({ spacesEnabled: true, stage: 1 })).toBe(true);
    expect(keepsAllowed({ spacesEnabled: false, stage: 1 })).toBe(false);
    expect(parseStoredSection("2")).toBe(2);
    expect(parseStoredSection("9")).toBeNull();
    expect(parseStoredSection(null)).toBeNull();
    expect(sectionChatPath(1)).toBe("/chat?section=1");
    expect(sectionChatPath(2)).toBe("/chat?section=2");
    expect(sectionChatPath(3)).toBe("/chat?section=3");
  });

  it("current subscriptions do not open a paid space or change the voice", () => {
    expect(stageFromLegacySubscription("monthly")).toBeNull();
    expect(stageFromLegacySubscription("yearly")).toBeNull();
    expect(paidStageChangesVoice(3)).toBe(false);
    delete process.env.VERCEL_ENV;
    delete process.env.WW_V2_LOCAL_STAGE;
    expect(resolveEffectiveStage(null)).toBe(1);
    expect(canUseStage2Tools(1)).toBe(false);
    expect(canUseStage3Perspectives(2)).toBe(false);
    expect(canUseStage3Perspectives(3)).toBe(true);
  });

  it("local stage override is ignored on hosted environments", () => {
    process.env.WW_V2_LOCAL_STAGE = "3";
    process.env.VERCEL_ENV = "production";
    expect(resolveLocalStageOverride()).toBeNull();
    delete process.env.VERCEL_ENV;
    delete process.env.NEXT_PUBLIC_VERCEL_ENV;
    expect(resolveLocalStageOverride()).toBe(3);
    expect(resolveEffectiveStage(null)).toBe(3);
  });

  it("stage 2 offers one line and does not open the four stage 3 questions", () => {
    const placed = applyStage2Perspective(false);
    expect(placed.send).toBe(false);
    expect(placed.sequence).toBe(false);
    expect(placed.composer).toBe("Try another perspective.");
    expect(stage3Perspectives(false)).toHaveLength(4);
    expect(stage3Perspectives(false)[0]).toMatchObject({
      title: "Another Assumption",
      text: "What else might be true here?",
    });
    expect(WW_V2_STAGE3_PERSPECTIVES.map((row) => row.en)).not.toContain(placed.composer);
    const one = applyStage3Perspective("wider-context", true);
    expect(one?.send).toBe(false);
    expect(one?.composer).toContain("视野");
    expect(leaveStage3Exploration().eraseConversation).toBe(false);
  });

  it("a draft is not a saved line until confirm", () => {
    const draft = proposeInsightDraft("I kept replaying the meeting.");
    expect(draft.saved).toBe(false);
    const row = {
      id: "k1",
      kind: "insight" as const,
      status: "draft" as const,
      body: draft.body,
      deletedAt: null,
    };
    expect(isOpenDraft(row)).toBe(true);
    expect(visibleSaved([row])).toHaveLength(0);
    const saved = confirmKeep(row, "I kept replaying the meeting.");
    expect(isConfirmedSaved(saved)).toBe(true);
    expect(visibleSaved([saved, rejectKeep(row)])).toEqual([saved]);
    expect(visibleSaved([deleteKeep(saved, "2026-10-26T00:00:00.000Z")])).toHaveLength(0);
    expect(keepCopy(false).disclaimer).toBe(WW_V2_DRAFT_DISCLAIMER_EN);
    expect(keepCopy(true).disclaimer).toBe(WW_V2_DRAFT_DISCLAIMER_ZH);
    expect(draftIsAdmissible("you are a nervous person")).toBe(false);
    expect(draftIsAdmissible("I kept replaying the meeting.")).toBe(true);
  });

  it("billing does not charge and does not reuse the current PayPal plans", () => {
    expect(WW_V2_STAGE2_PRICE_USD).toBe(9.99);
    expect(WW_V2_STAGE3_PRICE_USD).toBe(19.99);
    delete process.env.ENABLE_WW_V2_BILLING;
    expect(evaluateBillingReadiness().readyToCharge).toBe(false);
    expect(evaluateBillingReadiness().reason).toBe("flag_off");

    process.env.ENABLE_WW_V2_BILLING = "1";
    process.env.VERCEL_ENV = "production";
    expect(evaluateBillingReadiness().reason).toBe("production_blocked");

    delete process.env.VERCEL_ENV;
    delete process.env.NEXT_PUBLIC_VERCEL_ENV;
    process.env.NEXT_PUBLIC_PAYPAL_MONTHLY_PLAN_ID = "P-OLD-MONTH";
    process.env.WW_V2_PAYPAL_PLAN_STAGE2 = "P-OLD-MONTH";
    process.env.WW_V2_PAYPAL_PLAN_STAGE3 = "P-NEW-3";
    expect(evaluateBillingReadiness().reason).toBe("paypal_plan_not_connected");
    expect(isWwV2PaypalPlan("P-OLD-MONTH")).toBe(false);
    expect(stageForPaypalPlan("P-OLD-MONTH")).toBeNull();

    process.env.WW_V2_PAYPAL_PLAN_STAGE2 = "P-NEW-2";
    expect(evaluateBillingReadiness().readyToCharge).toBe(false);
    expect(evaluateBillingReadiness().reason).toBe("charge_deferred_until_founder_paypal_swap");
    expect(stageForPaypalPlan("P-NEW-3")).toBe(3);
  });
});
