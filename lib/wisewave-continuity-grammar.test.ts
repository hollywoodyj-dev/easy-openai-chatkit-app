import { describe, expect, it } from "vitest";
import { repairYouPronounAgreement } from "@/lib/wisewave-continuity-grammar";

describe("BR-D2 continuity grammar", () => {
  it("fixes verified you-benefits / you-faces pairs after user→you rewrite", () => {
    expect(
      repairYouPronounAgreement(
        "When the reflection feels like enough, you benefits from pausing."
      )
    ).toBe("When the reflection feels like enough, you benefit from pausing.");
    expect(repairYouPronounAgreement("Sometimes you faces a choice.")).toBe(
      "Sometimes you face a choice."
    );
  });

  it("does not rewrite unrelated insight meaning", () => {
    const keep = "You can leave the distinction where it is.";
    expect(repairYouPronounAgreement(keep)).toBe(keep);
  });
});
